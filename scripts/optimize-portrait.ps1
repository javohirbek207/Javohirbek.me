Add-Type -AssemblyName System.Drawing

$csharpCode = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class PortraitOptimizer {
    public static void Process(string srcPath, string dstPath, int maxOutHeight) {
        using (Bitmap src = new Bitmap(srcPath)) {
            int w = src.Width;
            int h = src.Height;
            Bitmap work = new Bitmap(w, h, PixelFormat.Format32bppArgb);

            BitmapData srcData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            BitmapData workData = work.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);

            int stride = srcData.Stride;
            int totalBytes = stride * h;
            byte[] srcBuf = new byte[totalBytes];
            byte[] dstBuf = new byte[totalBytes];
            Marshal.Copy(srcData.Scan0, srcBuf, 0, totalBytes);

            Func<int, int, bool> isBg = (int px, int py) => {
                int idx = py * stride + px * 4;
                byte b = srcBuf[idx];
                byte g = srcBuf[idx + 1];
                byte r = srcBuf[idx + 2];
                byte a = srcBuf[idx + 3];
                if (a < 100) return true;
                if (r > 212 && g > 212 && b > 202) return true;
                if (g > r + 3 && g > b + 2 && g > 50) return true;
                if (g >= r && g >= b && g > 165) return true;
                return false;
            };

            bool[] visited = new bool[w * h];
            Queue<int> q = new Queue<int>();

            for (int x = 0; x < w; x++) {
                if (isBg(x, 0)) { visited[x] = true; q.Enqueue(x); }
                int bIdx = (h - 1) * w + x;
                if (!visited[bIdx] && isBg(x, h - 1)) { visited[bIdx] = true; q.Enqueue(bIdx); }
            }
            for (int y = 0; y < h; y++) {
                int lIdx = y * w;
                if (!visited[lIdx] && isBg(0, y)) { visited[lIdx] = true; q.Enqueue(lIdx); }
                int rIdx = y * w + (w - 1);
                if (!visited[rIdx] && isBg(w - 1, y)) { visited[rIdx] = true; q.Enqueue(rIdx); }
            }

            while (q.Count > 0) {
                int cur = q.Dequeue();
                int cx = cur % w;
                int cy = cur / w;

                if (cy > 0) {
                    int up = cur - w;
                    if (!visited[up] && isBg(cx, cy - 1)) { visited[up] = true; q.Enqueue(up); }
                }
                if (cy < h - 1) {
                    int dn = cur + w;
                    if (!visited[dn] && isBg(cx, cy + 1)) { visited[dn] = true; q.Enqueue(dn); }
                }
                if (cx > 0) {
                    int lf = cur - 1;
                    if (!visited[lf] && isBg(cx - 1, cy)) { visited[lf] = true; q.Enqueue(lf); }
                }
                if (cx < w - 1) {
                    int rt = cur + 1;
                    if (!visited[rt] && isBg(cx + 1, cy)) { visited[rt] = true; q.Enqueue(rt); }
                }
            }

            int minX = w, maxX = 0, minY = h, maxY = 0;
            bool hasSubject = false;

            for (int y = 0; y < h; y++) {
                int rowOffset = y * stride;
                for (int x = 0; x < w; x++) {
                    int idx = rowOffset + x * 4;
                    int p = y * w + x;

                    if (visited[p] || x < w * 0.42 || x > w * 0.98 || y < 12) {
                        dstBuf[idx] = 0; dstBuf[idx + 1] = 0; dstBuf[idx + 2] = 0; dstBuf[idx + 3] = 0;
                        continue;
                    }

                    byte b = srcBuf[idx];
                    byte g = srcBuf[idx + 1];
                    byte r = srcBuf[idx + 2];

                    if ((g > r + 4 && g > b + 2 && g > 65) || (r > 215 && g > 215 && b > 205)) {
                        dstBuf[idx] = 0; dstBuf[idx + 1] = 0; dstBuf[idx + 2] = 0; dstBuf[idx + 3] = 0;
                        continue;
                    }

                    int avgRB = (r + b) / 2;
                    byte cleanG = (g > avgRB) ? (byte)avgRB : g;
                    double lum = 0.2126 * r + 0.7152 * cleanG + 0.0722 * b;
                    double graded = (lum < 128)
                        ? Math.Pow(lum / 128.0, 1.28) * 128.0
                        : 255.0 - Math.Pow((255.0 - lum) / 127.0, 1.22) * 127.0;
                    byte tone = (byte)Math.Max(0, Math.Min(255, (int)Math.Round(graded)));

                    dstBuf[idx] = tone;
                    dstBuf[idx + 1] = tone;
                    dstBuf[idx + 2] = tone;
                    dstBuf[idx + 3] = 255;

                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                    hasSubject = true;
                }
            }

            Marshal.Copy(dstBuf, 0, workData.Scan0, totalBytes);
            src.UnlockBits(srcData);
            work.UnlockBits(workData);

            if (hasSubject && maxX > minX && maxY > minY) {
                int subjW = maxX - minX + 1;
                int subjH = maxY - minY + 1;
                int cropW = (int)Math.Round(subjW * 1.08);

                double scale = subjH > maxOutHeight ? (double)maxOutHeight / subjH : 1.0;
                int outW = (int)Math.Round(cropW * scale);
                int outH = (int)Math.Round(subjH * scale);
                int drawW = (int)Math.Round(subjW * scale);

                using (Bitmap finalBmp = new Bitmap(outW, outH, PixelFormat.Format32bppArgb))
                using (Graphics gf = Graphics.FromImage(finalBmp)) {
                    gf.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    gf.SmoothingMode = SmoothingMode.HighQuality;
                    gf.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    gf.DrawImage(work, new Rectangle(0, 0, drawW, outH), minX, minY, subjW, subjH, GraphicsUnit.Pixel);
                    finalBmp.Save(dstPath, ImageFormat.Png);
                }
            } else {
                work.Save(dstPath, ImageFormat.Png);
            }
            work.Dispose();
        }
    }
}
"@

Add-Type -TypeDefinition $csharpCode -Language CSharp -ReferencedAssemblies System.Drawing
$src = (Resolve-Path "scripts\hero-portrait-raw.png").Path
$dst = Join-Path (Resolve-Path "public").Path "hero-portrait-cutout.png"
[PortraitOptimizer]::Process($src, $dst, 560)
$info = Get-Item $dst
Write-Host "[optimize-portrait] Created $($info.FullName) ($($info.Length) bytes)"
