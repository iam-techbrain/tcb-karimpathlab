"use client";

import React, { useMemo } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Position,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

export interface ServiceAreaTree {
  country: string;
  states: {
    name: string;
    cities: {
      name: string;
      areas: string[];
    }[];
  }[];
}

interface ServiceCoverageTreeProps {
  areaTree: ServiceAreaTree;
}

export default function ServiceCoverageTree({ areaTree }: ServiceCoverageTreeProps) {
  const { nodes, edges } = useMemo(() => {
    const builtNodes: Node[] = [];
    const builtEdges: Edge[] = [];

    const totalAreas =
      areaTree.states.reduce(
        (acc, st) => acc + st.cities.reduce((cAcc, ct) => cAcc + Math.max(1, ct.areas.length), 0),
        0
      ) || 1;

    const leafGap = 172;
    const totalWidth = Math.max(totalAreas * leafGap, 440);
    const centerX = totalWidth / 2;

    // Level 0: Country
    const countryId = "country-root";
    builtNodes.push({
      id: countryId,
      position: { x: centerX - 85, y: 12 },
      data: { label: `🌐  ${areaTree.country}` },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
      style: {
        background: "#0f6b4b",
        color: "#ffffff",
        border: "2px solid #0f6b4b",
        borderRadius: "9999px",
        fontWeight: 700,
        fontSize: "13px",
        padding: "9px 18px",
        width: 170,
        textAlign: "center",
        boxShadow: "0 8px 20px -6px rgba(15, 107, 75, 0.35)",
      },
    });

    let currentLeafIdx = 0;

    areaTree.states.forEach((state, sIdx) => {
      const stateLeafCount =
        state.cities.reduce((acc, ct) => acc + Math.max(1, ct.areas.length), 0) || 1;
      const stateStartX = currentLeafIdx * leafGap;
      const stateCenterX = stateStartX + (stateLeafCount * leafGap) / 2;
      const stateId = `state-${sIdx}`;

      // Level 1: State
      builtNodes.push({
        id: stateId,
        position: { x: stateCenterX - 75, y: 112 },
        data: { label: `🏛️  ${state.name}` },
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
        style: {
          background: "#ffffff",
          color: "#0f172a",
          border: "1.5px solid #0f6b4b",
          borderRadius: "12px",
          fontWeight: 700,
          fontSize: "12px",
          padding: "8px 14px",
          width: 150,
          textAlign: "center",
          boxShadow: "0 4px 12px -2px rgba(15, 23, 42, 0.06)",
        },
      });

      builtEdges.push({
        id: `e-${countryId}-${stateId}`,
        source: countryId,
        target: stateId,
        type: "default",
        animated: true,
        style: { stroke: "#0f6b4b", strokeWidth: 2 },
      });

      state.cities.forEach((city, cIdx) => {
        const cityLeafCount = Math.max(1, city.areas.length);
        const cityStartX = currentLeafIdx * leafGap;
        const cityCenterX = cityStartX + (cityLeafCount * leafGap) / 2;
        const cityId = `city-${sIdx}-${cIdx}`;

        // Level 2: City
        builtNodes.push({
          id: cityId,
          position: { x: cityCenterX - 75, y: 214 },
          data: { label: `📍  ${city.name}` },
          sourcePosition: Position.Bottom,
          targetPosition: Position.Top,
          style: {
            background: "#ecfdf5",
            color: "#0f6b4b",
            border: "1.5px solid #0f6b4b",
            borderRadius: "12px",
            fontWeight: 700,
            fontSize: "12px",
            padding: "8px 14px",
            width: 150,
            textAlign: "center",
            boxShadow: "0 4px 12px -2px rgba(15, 107, 75, 0.12)",
          },
        });

        builtEdges.push({
          id: `e-${stateId}-${cityId}`,
          source: stateId,
          target: cityId,
          type: "default",
          animated: true,
          style: { stroke: "#0f6b4b", strokeWidth: 2 },
        });

        // Level 3: Areas
        city.areas.forEach((area, aIdx) => {
          const areaX = (currentLeafIdx + aIdx) * leafGap + leafGap / 2 - 76;
          const areaId = `area-${sIdx}-${cIdx}-${aIdx}`;

          builtNodes.push({
            id: areaId,
            position: { x: areaX, y: 324 },
            data: { label: `● ${area}` },
            sourcePosition: Position.Bottom,
            targetPosition: Position.Top,
            style: {
              background: "#ffffff",
              color: "#0f172a",
              border: "1px solid #cbd5e1",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "11px",
              padding: "7px 10px",
              width: 152,
              textAlign: "center",
              boxShadow: "0 2px 8px -2px rgba(15, 23, 42, 0.05)",
            },
          });

          builtEdges.push({
            id: `e-${cityId}-${areaId}`,
            source: cityId,
            target: areaId,
            type: "default",
            animated: true,
            style: { stroke: "#10b981", strokeWidth: 1.75 },
          });
        });

        currentLeafIdx += cityLeafCount;
      });
    });

    return { nodes: builtNodes, edges: builtEdges };
  }, [areaTree]);

  return (
    <div className="w-full h-[400px] rounded-xl border border-border bg-white overflow-hidden [&_.react-flow__handle]:opacity-0">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.16 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        panOnDrag={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#e2e8f0" />
      </ReactFlow>
    </div>
  );
}
