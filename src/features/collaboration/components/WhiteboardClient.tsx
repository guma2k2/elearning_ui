"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Eraser, PenTool, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";

const COLOR_SWATCHES = [
  "#0f172a",
  "#4f46e5",
  "#dc2626",
  "#16a34a",
  "#d97706",
] as const;

export function WhiteboardClient() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawingRef = useRef(false);

  const [color, setColor] = useState<string>("#0f172a");
  const [brushSize, setBrushSize] = useState<number>(4);
  const [isEraser, setIsEraser] = useState<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.parentElement?.clientWidth || window.innerWidth - 32;
    canvas.height = Math.max(420, window.innerHeight - 140);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctxRef.current = ctx;
  }, []);

  const getCoords = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { x, y } = getCoords(event);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = isEraser ? "#ffffff" : color;
    ctx.lineWidth = isEraser ? brushSize * 3 : brushSize;
    drawingRef.current = true;
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !ctxRef.current) return;
    const { x, y } = getCoords(event);
    ctxRef.current.lineTo(x, y);
    ctxRef.current.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    ctxRef.current?.closePath();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "whiteboard.png";
    link.click();
  };

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href={ROUTES.HOME}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="text-sm font-semibold sm:text-base">Whiteboard</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Select color ${swatch}`}
                onClick={() => {
                  setIsEraser(false);
                  setColor(swatch);
                }}
                className={cn(
                  "h-6 w-6 rounded-full border transition-transform",
                  !isEraser && color === swatch && "scale-110 ring-2 ring-primary ring-offset-1"
                )}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>

          <input
            type="range"
            min={1}
            max={20}
            value={brushSize}
            onChange={(event) => setBrushSize(Number(event.target.value))}
            aria-label="Brush size"
            className="w-24 accent-primary"
          />

          <Button
            type="button"
            size="sm"
            variant={!isEraser ? "default" : "outline"}
            onClick={() => setIsEraser(false)}
          >
            <PenTool className="h-3.5 w-3.5" />
            Pen
          </Button>

          <Button
            type="button"
            size="sm"
            variant={isEraser ? "default" : "outline"}
            onClick={() => setIsEraser(true)}
          >
            <Eraser className="h-3.5 w-3.5" />
            Eraser
          </Button>

          <Button type="button" size="sm" variant="outline" onClick={handleClear}>
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </Button>

          <Button type="button" size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5" />
            Save PNG
          </Button>
        </div>
      </header>

      <main className="flex-1 p-4">
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="block w-full touch-none cursor-crosshair"
          />
        </div>
      </main>
    </div>
  );
}
