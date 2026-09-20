import sys
import math
import subprocess
import os

def render_heart_video(output_path, duration=9, fps=30, width=640, height=360):
    total_frames = int(duration * fps)
    print(f"Generating Heart Video: {total_frames} frames ({duration}s @ {fps}fps, {width}x{height})...")

    # Launch ffmpeg process reading PPM stream from stdin
    cmd = [
        "ffmpeg", "-y",
        "-f", "image2pipe",
        "-vcodec", "ppm",
        "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "22",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        output_path
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

    # Rib cage bones parameters (left and right ribs)
    ribs = []
    for i in range(7):
        y_center = 70 + i * 36
        ribs.append((y_center, 120 + i * 16, 22))

    for frame_idx in range(total_frames):
        t = frame_idx / fps
        
        # Cardiac rhythm: Heart rate ~75 BPM -> cycle = 0.8s
        cycle_phase = (t % 0.8) / 0.8
        # Two-stage beat: Atrial systole then Ventricular systole
        if cycle_phase < 0.18:
            beat = math.sin(cycle_phase / 0.18 * math.pi) * 0.14
        elif cycle_phase < 0.40:
            p2 = (cycle_phase - 0.18) / 0.22
            beat = -math.sin(p2 * math.pi) * 0.08
        else:
            beat = 0.0

        # Heart center & slight 3D hover/rotation
        hover_y = math.sin(t * 1.2) * 5
        hover_x = math.cos(t * 0.9) * 3
        hx = width // 2 + int(hover_x)
        hy = height // 2 + 15 + int(hover_y)
        scale = 1.0 + beat

        # Base dimensions of heart
        hw = int(105 * scale)
        hh = int(120 * scale)

        # Pulse glow for coronary vessels
        vessel_glow = max(0.0, beat / 0.14)

        # Build raw frame buffer (PPM)
        header = f"P6\n{width} {height}\n255\n".encode("ascii")
        frame_bytes = bytearray(width * height * 3)

        # We can calculate row by row or pixel by pixel efficiently
        # Precompute coordinate grids
        for y in range(height):
            # Background: Clinical pale silver/white gradient with vignette
            bg_dy = (y - height / 2) / (height / 2)
            for x in range(width):
                bg_dx = (x - width / 2) / (width / 2)
                d_sq = bg_dx * bg_dx + bg_dy * bg_dy
                
                # Soft medical white/light grey vignette
                base_val = max(0, min(255, int(246 - d_sq * 35)))
                r = base_val
                g = base_val - 2
                b = base_val - 1

                # 1. Draw Ribs & Thoracic Skeleton in Background
                for ry, rx_span, r_thick in ribs:
                    # Left rib
                    dx_l = x - (hx - rx_span)
                    dy_r = y - ry - (x - hx) * 0.12
                    dist_l = (dx_l * 0.4)**2 + (dy_r)**2
                    if dist_l < r_thick**2:
                        factor = 1.0 - math.sqrt(dist_l) / r_thick
                        bone = int(195 + factor * 45)
                        r = int(r * (1 - factor * 0.6) + bone * factor * 0.6)
                        g = int(g * (1 - factor * 0.6) + (bone - 4) * factor * 0.6)
                        b = int(b * (1 - factor * 0.6) + (bone - 3) * factor * 0.6)

                    # Right rib
                    dx_r = x - (hx + rx_span)
                    dy_r = y - ry + (x - hx) * 0.12
                    dist_r = (dx_r * 0.4)**2 + (dy_r)**2
                    if dist_r < r_thick**2:
                        factor = 1.0 - math.sqrt(dist_r) / r_thick
                        bone = int(195 + factor * 45)
                        r = int(r * (1 - factor * 0.6) + bone * factor * 0.6)
                        g = int(g * (1 - factor * 0.6) + (bone - 4) * factor * 0.6)
                        b = int(b * (1 - factor * 0.6) + (bone - 3) * factor * 0.6)

                # 2. Great Vessels (Aorta & Pulmonary Artery above heart)
                # Aortic Arch (curving crimson tube)
                aorta_cx = hx + 10
                aorta_cy = hy - hh + 10
                adx = x - aorta_cx
                ady = y - aorta_cy
                aorta_dist = math.sqrt(adx * adx + ady * ady)
                if 22 < aorta_dist < 46 and y < hy - hh + 30 and x < hx + 35:
                    shade = 1.0 - abs(aorta_dist - 34) / 12
                    r = int(r * (1 - shade) + (185 + shade * 60) * shade)
                    g = int(g * (1 - shade) + 15 * shade)
                    b = int(b * (1 - shade) + 30 * shade)

                # Pulmonary Artery (curving bluish-purple vessel crossing under aorta)
                pa_cx = hx - 22
                pa_cy = hy - hh + 20
                pdx = x - pa_cx
                pdy = y - pa_cy
                pa_dist = math.sqrt(pdx * pdx + pdy * pdy)
                if 16 < pa_dist < 36 and y < hy - hh + 45 and x > hx - 45:
                    shade = 1.0 - abs(pa_dist - 26) / 10
                    r = int(r * (1 - shade) + 40 * shade)
                    g = int(g * (1 - shade) + 60 * shade)
                    b = int(b * (1 - shade) + (140 + shade * 60) * shade)

                # 3. Main Heart Muscle Body (Ventricles & Atria)
                dx = (x - hx) / hw
                dy = (y - hy) / hh
                
                # Organic Heart shape equation: (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
                # Modified anatomical ventricular shape
                h_val = (dx*dx + dy*dy - 0.72)
                heart_eq = h_val*h_val*h_val - (dx*dx) * (dy*dy*dy)

                if heart_eq < 0.05:
                    # Depth / 3D shading
                    dist_center = math.sqrt(dx*dx + dy*dy)
                    normal_z = max(0.0, 1.0 - dist_center)
                    light_x = -0.35
                    light_y = -0.45
                    light_z = 0.8
                    dot = max(0.0, -dx * light_x - dy * light_y + normal_z * light_z)
                    
                    # Myocardial deep red base
                    base_r = int(140 + dot * 95)
                    base_g = int(10 + dot * 35)
                    base_b = int(22 + dot * 45)

                    # Specular shine
                    spec = max(0.0, dot - 0.7) / 0.3
                    base_r = min(255, int(base_r + spec * 90))
                    base_g = min(255, int(base_g + spec * 70))
                    base_b = min(255, int(base_b + spec * 80))

                    # 4. Coronary Arteries (Pulsing branching network on heart surface)
                    ca_x = dx * 100
                    ca_y = dy * 100
                    # Branch 1: Left anterior descending artery
                    dist_ca1 = abs(ca_x - (ca_y * 0.45 + math.sin(ca_y * 0.15) * 6))
                    dist_ca2 = abs(ca_x + 18 - (ca_y * -0.3 + math.cos(ca_y * 0.2) * 5))
                    
                    if dist_ca1 < 2.5 or (dist_ca2 < 2.0 and ca_y > -20):
                        glow = vessel_glow * 100
                        base_r = min(255, int(220 + glow))
                        base_g = min(255, int(40 + glow * 0.6))
                        base_b = min(255, int(50 + glow * 0.4))

                    # Edge anti-aliasing
                    edge_alpha = max(0.0, min(1.0, (0.05 - heart_eq) * 20))
                    r = int(r * (1 - edge_alpha) + base_r * edge_alpha)
                    g = int(g * (1 - edge_alpha) + base_g * edge_alpha)
                    b = int(b * (1 - edge_alpha) + base_b * edge_alpha)

                idx = (y * width + x) * 3
                frame_bytes[idx] = r
                frame_bytes[idx + 1] = g
                frame_bytes[idx + 2] = b

        proc.stdin.write(header)
        proc.stdin.write(frame_bytes)

    proc.stdin.close()
    proc.wait()
    print("Heart video generated successfully:", output_path)


def render_blood_stream_video(output_path, duration=9, fps=30, width=640, height=360):
    total_frames = int(duration * fps)
    print(f"Generating Blood Stream Video: {total_frames} frames ({duration}s @ {fps}fps, {width}x{height})...")

    cmd = [
        "ffmpeg", "-y",
        "-f", "image2pipe",
        "-vcodec", "ppm",
        "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "22",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        output_path
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

    # 3D Red Blood Cells particles array
    # Each cell: [base_x, base_y, speed_z, radius, spin_phase, angle, phase_offset]
    num_cells = 32
    import random
    random.seed(42)
    cells = []
    for i in range(num_cells):
        angle = random.uniform(0, math.pi * 2)
        dist_radial = random.uniform(20, 160)
        bx = dist_radial * math.cos(angle)
        by = dist_radial * math.sin(angle)
        speed_z = random.uniform(0.18, 0.45)
        radius = random.uniform(22, 46)
        spin = random.uniform(-2.5, 2.5)
        cells.append({
            'bx': bx,
            'by': by,
            'z': random.uniform(0.1, 1.0), # 0 = near camera, 1 = far in tunnel
            'speed': speed_z,
            'r': radius,
            'spin': spin,
            'tilt': random.uniform(0.2, 0.9)
        })

    for frame_idx in range(total_frames):
        t = frame_idx / fps
        header = f"P6\n{width} {height}\n255\n".encode("ascii")
        frame_bytes = bytearray(width * height * 3)

        # Update and sort cells from back (z=1.0) to front (z=0.0)
        current_cells = []
        for c in cells:
            # Advance z
            cz = (c['z'] - t * c['speed']) % 1.0
            scale = 1.0 / (cz + 0.3) # Perspective scale
            # Radial outward motion as approaching camera
            screen_x = width // 2 + int(c['bx'] * scale * 0.7)
            screen_y = height // 2 + int(c['by'] * scale * 0.7)
            cell_rad = int(c['r'] * scale * 0.35)
            rot = t * c['spin']
            current_cells.append((cz, screen_x, screen_y, cell_rad, rot, c['tilt']))

        current_cells.sort(key=lambda x: x[0], reverse=True) # Draw farthest first

        # Background: Arterial Lumen tunnel with deep red glow & glowing center
        for y in range(height):
            dy = (y - height / 2) / (height / 2)
            for x in range(width):
                dx = (x - width / 2) / (width / 2)
                dist_radial = math.sqrt(dx * dx + dy * dy)
                
                # Arterial wall undulating pulse
                wall_pulse = math.sin(dist_radial * 4 - t * 3) * 0.08
                eff_dist = dist_radial + wall_pulse
                
                # Center glow (bright luminous red at center of lumen)
                center_glow = max(0.0, 1.0 - eff_dist * 1.4)
                
                r = int(min(255, 110 + center_glow * 135 + eff_dist * 20))
                g = int(min(255, 12 + center_glow * 60))
                b = int(min(255, 20 + center_glow * 45))

                # Vignette at extreme edges (arterial walls)
                if eff_dist > 0.8:
                    edge_dark = min(1.0, (eff_dist - 0.8) / 0.5)
                    r = int(r * (1.0 - edge_dark * 0.6))
                    g = int(g * (1.0 - edge_dark * 0.7))
                    b = int(b * (1.0 - edge_dark * 0.7))

                idx = (y * width + x) * 3
                frame_bytes[idx] = r
                frame_bytes[idx + 1] = g
                frame_bytes[idx + 2] = b

        # Render each cell onto frame_bytes
        for cz, cx, cy, rad, rot, tilt in current_cells:
            if rad < 3:
                continue
            # Bounding box
            x0 = max(0, cx - rad - 2)
            x1 = min(width, cx + rad + 2)
            y0 = max(0, cy - rad - 2)
            y1 = min(height, cy + rad + 2)

            cos_r = math.cos(rot)
            sin_r = math.sin(rot)

            for py in range(y0, y1):
                dy = py - cy
                for px in range(x0, x1):
                    dx = px - cx
                    # Rotate coordinates
                    rx = (dx * cos_r - dy * sin_r)
                    ry = (dx * sin_r + dy * cos_r) / tilt
                    dist_sq = (rx * rx + ry * ry) / (rad * rad)

                    if dist_sq < 1.0:
                        # Biconcave erythrocyte profile: center is depressed (dimple)
                        dist_norm = math.sqrt(dist_sq)
                        # Rim profile
                        rim_height = math.sin(dist_norm * math.pi)
                        
                        # Shading with top-left light
                        nx = rx / rad
                        ny = ry / rad
                        nz = rim_height * 0.8
                        norm = math.sqrt(nx*nx + ny*ny + nz*nz) or 1.0
                        dot = max(0.1, (-nx * 0.4 - ny * 0.5 + nz * 0.8) / norm)

                        # Concave center shadow
                        concave_factor = 1.0 - max(0.0, 1.0 - dist_norm * 2.2) * 0.65

                        cell_r = int(min(255, (160 + dot * 95) * concave_factor))
                        cell_g = int(min(255, (10 + dot * 35) * concave_factor))
                        cell_b = int(min(255, (25 + dot * 40) * concave_factor))

                        # Atmospheric distance haze (farther cells blend into red plasma)
                        fog = cz * 0.65
                        final_r = int(cell_r * (1 - fog) + 160 * fog)
                        final_g = int(cell_g * (1 - fog) + 20 * fog)
                        final_b = int(cell_b * (1 - fog) + 30 * fog)

                        # Anti-aliasing rim
                        alpha = max(0.0, min(1.0, (1.0 - dist_sq) * 3.5))

                        idx = (py * width + px) * 3
                        bg_r = frame_bytes[idx]
                        bg_g = frame_bytes[idx + 1]
                        bg_b = frame_bytes[idx + 2]

                        frame_bytes[idx] = int(bg_r * (1 - alpha) + final_r * alpha)
                        frame_bytes[idx + 1] = int(bg_g * (1 - alpha) + final_g * alpha)
                        frame_bytes[idx + 2] = int(bg_b * (1 - alpha) + final_b * alpha)

        proc.stdin.write(header)
        proc.stdin.write(frame_bytes)

    proc.stdin.close()
    proc.wait()
    print("Blood stream video generated successfully:", output_path)

if __name__ == "__main__":
    os.makedirs("public/videos", exist_ok=True)
    render_heart_video("public/videos/beating_heart.mp4", duration=9, fps=30, width=540, height=360)
    render_blood_stream_video("public/videos/blood_stream.mp4", duration=9, fps=30, width=540, height=360)
