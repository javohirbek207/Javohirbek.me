Add-Type -AssemblyName System.Drawing

$csharpCode = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class OgPortraitHelper {
    public static Bitmap FadeCutout(string path) {
        using (Bitmap src = new Bitmap(path)) {
            int w = src.Width;
            int h = src.Height;
            Bitmap dst = new Bitmap(w, h, PixelFormat.Format32bppArgb);
            BitmapData srcData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            BitmapData dstData = dst.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
            int stride = srcData.Stride;
            int bytes = stride * h;
            byte[] buf = new byte[bytes];
            Marshal.Copy(srcData.Scan0, buf, 0, bytes);
            for (int y = 0; y < h; y++) {
                double factor = (y > h * 0.80) ? Math.Max(0.0, 1.0 - ((y - h * 0.80) / (h * 0.20))) : 1.0;
                int rowOffset = y * stride;
                for (int x = 0; x < w; x++) {
                    int idx = rowOffset + x * 4;
                    buf[idx + 3] = (byte)(buf[idx + 3] * factor);
                }
            }
            Marshal.Copy(buf, 0, dstData.Scan0, bytes);
            src.UnlockBits(srcData);
            dst.UnlockBits(dstData);
            return dst;
        }
    }
}
"@

Add-Type -TypeDefinition $csharpCode -Language CSharp -ReferencedAssemblies System.Drawing

$width = 1200
$height = 630

$bmp = New-Object System.Drawing.Bitmap $width, $height
$g = [System.Drawing.Graphics]::FromImage($bmp)

$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

$g.Clear([System.Drawing.Color]::FromArgb(255, 255, 255, 255))

function Get-RoundedRectPath($rect, $radius) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $diameter = $radius * 2
    $arc = New-Object System.Drawing.Rectangle $rect.X, $rect.Y, $diameter, $diameter
    $path.AddArc($arc, 180, 90)
    $arc.X = $rect.Right - $diameter
    $path.AddArc($arc, 270, 90)
    $arc.Y = $rect.Bottom - $diameter
    $path.AddArc($arc, 0, 90)
    $arc.X = $rect.Left
    $path.AddArc($arc, 90, 90)
    $path.CloseFigure()
    return $path
}

$framePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 228, 228, 231), 1.5)
$frameRect = New-Object System.Drawing.Rectangle(24, 24, 1152, 582)
$framePath = Get-RoundedRectPath $frameRect 24
$g.DrawPath($framePen, $framePath)

$portraitPath = "public\hero-portrait-cutout.png"
if (Test-Path $portraitPath) {
    $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $glowRect = New-Object System.Drawing.Rectangle 740, 100, 420, 420
    $glowPath.AddEllipse($glowRect)
    $glowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush $glowPath
    $glowBrush.CenterColor = [System.Drawing.Color]::FromArgb(100, 240, 240, 242)
    $glowBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 255, 255, 255))
    $g.FillEllipse($glowBrush, $glowRect)
    $glowBrush.Dispose()

    $cleanPortrait = [OgPortraitHelper]::FadeCutout((Resolve-Path $portraitPath).Path)
    $targetH = 480
    $scale = $targetH / $cleanPortrait.Height
    $targetW = [int]($cleanPortrait.Width * $scale)
    $targetX = 1176 - $targetW
    $targetY = 630 - $targetH
    $g.DrawImage($cleanPortrait, $targetX, $targetY, $targetW, $targetH)
    $cleanPortrait.Dispose()
}

$leftX = 72
$topY = 74

$badgeRect = New-Object System.Drawing.Rectangle $leftX, $topY, 310, 36
$badgePath = Get-RoundedRectPath $badgeRect 18
$badgeBgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 244, 244, 245))
$badgeBorderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 228, 228, 231), 1)
$g.FillPath($badgeBgBrush, $badgePath)
$g.DrawPath($badgeBorderPen, $badgePath)

$dotBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 16, 185, 129))
$g.FillEllipse($dotBrush, ($leftX + 16), ($topY + 13), 10, 10)

$badgeFont = New-Object System.Drawing.Font("Consolas", 10.5, [System.Drawing.FontStyle]::Bold)
$badgeTextBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 63, 63, 70))
$g.DrawString("JAVOHIRBEK.ME   PORTFOLIO", $badgeFont, $badgeTextBrush, ($leftX + 34), ($topY + 9))

$nameFont = New-Object System.Drawing.Font("Segoe UI", 40, [System.Drawing.FontStyle]::Bold)
$nameBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 9, 9, 11))
$nameY = $topY + 62
$g.DrawString("Javohirbek Maxmutov.", $nameFont, $nameBrush, $leftX, $nameY)

$roleY = $nameY + 80
$roleFont = New-Object System.Drawing.Font("Segoe UI", 21, [System.Drawing.FontStyle]::Bold)
$roleBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 39, 39, 42))
$g.DrawString("Full-Stack Student & Junior Data Analyst", $roleFont, $roleBrush, $leftX, $roleY)

$descY = $roleY + 46
$descFont = New-Object System.Drawing.Font("Segoe UI", 14, [System.Drawing.FontStyle]::Regular)
$descBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 82, 82, 91))
$descText = "2nd-year Full-Stack Development student at PDP University.`nPracticing Python (Pandas), SQL, Power BI/DAX & web apps."
$g.DrawString($descText, $descFont, $descBrush, $leftX, $descY)

$pillsY = $descY + 72
$skills = @("Python", "JavaScript", "SQL", "Pandas", "Power BI / DAX", "React")
$pillFont = New-Object System.Drawing.Font("Consolas", 10.5, [System.Drawing.FontStyle]::Regular)
$pillBgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 250, 250, 250))
$pillBorderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 228, 228, 231), 1)
$pillTextBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 39, 39, 42))

$curPillX = $leftX
foreach ($skill in $skills) {
    $textW = $g.MeasureString($skill, $pillFont).Width
    $pillW = [int]($textW + 18)
    $pillH = 32
    $pRect = New-Object System.Drawing.Rectangle $curPillX, $pillsY, $pillW, $pillH
    $pPath = Get-RoundedRectPath $pRect 8
    $g.FillPath($pillBgBrush, $pPath)
    $g.DrawPath($pillBorderPen, $pPath)
    $g.DrawString($skill, $pillFont, $pillTextBrush, ($curPillX + 9), ($pillsY + 7))
    $curPillX += ($pillW + 8)
}

$bottomY = 538
$linePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 244, 244, 245), 1)
$g.DrawLine($linePen, $leftX, ($bottomY - 18), ($leftX + 580), ($bottomY - 18))

$bottomFontBold = New-Object System.Drawing.Font("Consolas", 11, [System.Drawing.FontStyle]::Bold)
$bottomFontReg = New-Object System.Drawing.Font("Consolas", 11, [System.Drawing.FontStyle]::Regular)
$bottomDarkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 9, 9, 11))
$bottomGrayBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 82, 82, 91))

$bullet = [char]0x2022
$g.DrawString("https://javohirbek.me", $bottomFontBold, $bottomDarkBrush, $leftX, $bottomY)
$bottomText = " $bullet  Tashkent, Uzbekistan  $bullet  PDP University"
$g.DrawString($bottomText, $bottomFontReg, $bottomGrayBrush, ($leftX + 188), $bottomY)

$outputPublic = "public\og-image.png"
$bmp.Save($outputPublic, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "[og-image] Successfully generated: $outputPublic"

if (Test-Path "dist") {
    $outputDist = "dist\og-image.png"
    $bmp.Save($outputDist, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Host "[og-image] Successfully generated: $outputDist"
}

$g.Dispose()
$bmp.Dispose()
