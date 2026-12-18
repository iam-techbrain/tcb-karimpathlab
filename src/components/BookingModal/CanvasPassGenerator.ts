import { BookingPassData } from "@/types/booking";
import { LAB_CONTACT } from "@/data/testsData";

const MONO_FONT = '"JetBrains Mono", "Courier New", Consolas, monospace';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [];
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  words.forEach((word) => {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y: number,
  x2: number
) {
  ctx.save();
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.8;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

function drawDoubleDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y: number,
  x2: number
) {
  ctx.save();
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.moveTo(x1, y + 6);
  ctx.lineTo(x2, y + 6);
  ctx.stroke();
  ctx.restore();
}

function drawThermalPaperPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  toothW = 14,
  toothH = 8
) {
  const teethCount = Math.floor(w / toothW);
  const actualToothW = w / teethCount;

  ctx.beginPath();
  ctx.moveTo(x, y + toothH);

  // Top serrated edge
  for (let i = 0; i < teethCount; i++) {
    const tx = x + i * actualToothW;
    ctx.lineTo(tx + actualToothW / 2, y);
    ctx.lineTo(tx + actualToothW, y + toothH);
  }

  // Right edge
  ctx.lineTo(x + w, y + h - toothH);

  // Bottom serrated edge (right to left)
  for (let i = teethCount - 1; i >= 0; i--) {
    const tx = x + i * actualToothW;
    ctx.lineTo(tx + actualToothW / 2, y + h);
    ctx.lineTo(tx, y + h - toothH);
  }

  ctx.closePath();
}

export function generateBookingCardCanvas(
  data: BookingPassData,
  _logoImage?: HTMLImageElement | null
): HTMLCanvasElement {
  const W = 620;
  const OUTER_X = 34;
  const OUTER_Y = 28;
  const PAPER_W = W - OUTER_X * 2;
  const PAD = 32;
  const CONTENT_X1 = OUTER_X + PAD;
  const CONTENT_X2 = OUTER_X + PAPER_W - PAD;
  const CONTENT_W = CONTENT_X2 - CONTENT_X1;

  const measureCanvas = document.createElement("canvas");
  const mctx = measureCanvas.getContext("2d");

  const testText = data.test || "Complete Blood Count (CBC)";
  const slotText = data.slot || "Morning (6:00 AM - 9:00 AM)";
  const addrText = data.address || "Patna, Bihar";

  let testLines = [testText];
  let slotLines = [slotText];
  let addrLines = [addrText];

  if (mctx) {
    mctx.font = `700 14px ${MONO_FONT}`;
    testLines = wrapLines(mctx, testText, CONTENT_W - 155);
    slotLines = wrapLines(mctx, slotText, CONTENT_W - 155);
    addrLines = wrapLines(mctx, addrText, CONTENT_W);
  }

  const rowH = 30;
  const lineH = 22;

  const headerH = 92;
  const slipTitleH = 44;
  const block1H = 3 * rowH + Math.max(1, slotLines.length) * lineH + 22;
  const block2H = 2 * rowH + 22;
  const block3H = 2 * rowH + Math.max(1, testLines.length) * lineH + 22;
  const addrBlockH = 30 + addrLines.length * lineH + 24;
  const totalBlockH = data.originalPrice > data.price ? 78 : 56;
  const footerH = 128;

  const PAPER_H =
    headerH +
    slipTitleH +
    block1H +
    block2H +
    block3H +
    addrBlockH +
    totalBlockH +
    footerH;

  const H = PAPER_H + OUTER_Y * 2;

  const dpr =
    typeof window !== "undefined"
      ? Math.max(window.devicePixelRatio || 1, 2)
      : 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.scale(dpr, dpr);

  // 1. Soft cool slate outer background (ATM slip backdrop)
  ctx.fillStyle = "#e6ebf2";
  ctx.fillRect(0, 0, W, H);

  // 2. White serrated thermal paper with drop shadow
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 8;
  drawThermalPaperPath(ctx, OUTER_X, OUTER_Y, PAPER_W, PAPER_H, 14, 8);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  // Helper for left-right monospace rows
  let y = OUTER_Y + 42;

  const drawRow = (label: string, value: string, valueLines?: string[]) => {
    ctx.font = `600 13.5px ${MONO_FONT}`;
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "left";
    ctx.fillText(label, CONTENT_X1, y);

    ctx.font = `700 14px ${MONO_FONT}`;
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "right";

    const lines = valueLines && valueLines.length > 0 ? valueLines : [value];
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, CONTENT_X2, y + idx * lineH);
    });

    ctx.textAlign = "left";
    y += lines.length > 1 ? lines.length * lineH + 10 : rowH;
  };

  // 3. Lab Header
  ctx.textAlign = "center";
  ctx.font = `800 24px ${MONO_FONT}`;
  ctx.fillStyle = "#0f172a";
  ctx.fillText("KARIM PATH LAB", W / 2, y);
  y += 24;

  ctx.font = `500 13px ${MONO_FONT}`;
  ctx.fillStyle = "#475569";
  ctx.fillText(`24/7 Home Collection: ${LAB_CONTACT.phone}`, W / 2, y);
  y += 22;

  drawDashedLine(ctx, CONTENT_X1, y, CONTENT_X2);
  y += 26;

  // 4. Slip Title
  ctx.font = `700 15px ${MONO_FONT}`;
  ctx.fillStyle = "#0f172a";
  ctx.fillText("DIAGNOSTIC BOOKING SLIP", W / 2, y);
  y += 18;

  drawDashedLine(ctx, CONTENT_X1, y, CONTENT_X2);
  y += 28;
  ctx.textAlign = "left";

  // 5. Block 1: Slip Metadata
  drawRow("SLIP NO", data.refCode);
  drawRow("DATE", data.date || "Today");
  drawRow("TIME SLOT", slotText, slotLines);
  drawRow(
    "VISIT MODE",
    data.visitMode === "lab" ? "Lab Visit" : "Home Collection"
  );

  y -= 4;
  drawDashedLine(ctx, CONTENT_X1, y, CONTENT_X2);
  y += 28;

  // 6. Block 2: Patient Info
  drawRow("PATIENT", data.name || "Patient");
  drawRow("PATIENT MOB", data.mobile ? `+91 ${data.mobile}` : "Pending");

  y -= 4;
  drawDashedLine(ctx, CONTENT_X1, y, CONTENT_X2);
  y += 28;

  // 7. Block 3: Test & Phlebotomist Info
  drawRow("TEST / PKG", testText, testLines);
  drawRow("PHLEBOTOMIST", LAB_CONTACT.phlebotomist);
  drawRow("HELPLINE", LAB_CONTACT.phone);

  y -= 4;
  drawDashedLine(ctx, CONTENT_X1, y, CONTENT_X2);
  y += 26;

  // 8. Block 4: Collection Address
  ctx.font = `600 13px ${MONO_FONT}`;
  ctx.fillStyle = "#64748b";
  ctx.fillText("COLLECTION ADDRESS:", CONTENT_X1, y);
  y += 22;

  ctx.font = `700 14px ${MONO_FONT}`;
  ctx.fillStyle = "#0f172a";
  addrLines.forEach((line) => {
    ctx.fillText(line, CONTENT_X1, y);
    y += lineH;
  });
  y += 10;

  // 9. Double Dashed Divider + Total Fee
  drawDoubleDashedLine(ctx, CONTENT_X1, y, CONTENT_X2);
  y += 34;

  ctx.font = `800 16px ${MONO_FONT}`;
  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "left";
  ctx.fillText("NET PAYABLE (20% OFF)", CONTENT_X1, y);

  ctx.font = `800 22px ${MONO_FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(`₹${data.price}`, CONTENT_X2, y + 1);
  ctx.textAlign = "left";

  if (data.originalPrice > data.price) {
    const saved = data.originalPrice - data.price;
    y += 20;
    ctx.font = `600 12px ${MONO_FONT}`;
    ctx.fillStyle = "#059669";
    ctx.textAlign = "right";
    ctx.fillText(
      `MRP ₹${data.originalPrice} · Saved ₹${saved} (${LAB_CONTACT.promoCode})`,
      CONTENT_X2,
      y
    );
    ctx.textAlign = "left";
  }

  y += 20;
  drawDashedLine(ctx, CONTENT_X1, y, CONTENT_X2);
  y += 24;

  // 10. Centered Barcode
  const barWidths = [
    3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 2, 4, 1, 3,
    1, 2, 1, 3, 2,
  ];
  const barGap = 3;
  const totalBarW =
    barWidths.reduce((sum, w) => sum + w, 0) + (barWidths.length - 1) * barGap;
  let barX = (W - totalBarW) / 2;
  ctx.fillStyle = "#0f172a";
  barWidths.forEach((bw) => {
    ctx.fillRect(barX, y, bw, 34);
    barX += bw + barGap;
  });

  y += 54;

  // 11. Footer Thank You Note
  ctx.textAlign = "center";
  ctx.font = `600 11.5px ${MONO_FONT}`;
  ctx.fillStyle = "#475569";
  ctx.fillText("THANK YOU FOR CHOOSING KARIM PATH LAB", W / 2, y);
  y += 17;
  ctx.fillText("100% STERILE · NABL-STANDARD DOORSTEP CARE", W / 2, y);
  ctx.textAlign = "left";

  return canvas;
}

export function buildWhatsAppMessage(data: BookingPassData): string {
  const saved = data.originalPrice - data.price;
  return `━━━━━━━━━━━━━━━━━━━
🧪 *NEW LAB TEST BOOKING* 🧪
*Slip No:* ${data.refCode}
*Lab:* Karim Path Lab (Patna)
👤 *Patient Name:* ${data.name}
📞 *Phone:* +91 ${data.mobile}
🔬 *Test Package:* ${data.test}
💰 *Original MRP:* ₹${data.originalPrice}
🎁 *20% Discount:* -₹${saved} Saved (PATNA20)
✅ *Net Payable:* *₹${data.price} ONLY*
📅 *Date:* ${data.date}
⏰ *Time Slot:* ${data.slot}
📍 *Address:* ${data.address}
━━━━━━━━━━━━━━━━━━━`;
}
