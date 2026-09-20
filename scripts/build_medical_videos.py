import math
import os
import shutil
import subprocess

def create_heart_svg_frame(t, frame_idx, width=640, height=360):
    # Cardiac cycle: 75 bpm -> cycle = 0.8s
    phase = (t % 0.8) / 0.8
    
    # Dual-phase heartbeat: Atrial systole (quick twitch) + Ventricular systole (strong squeeze)
    if phase < 0.15:
        # Pre-twitch
        beat = math.sin(phase / 0.15 * math.pi) * 0.05
        glow = 0.4
    elif phase < 0.42:
        # Main systole squeeze
        p = (phase - 0.15) / 0.27
        beat = -math.sin(p * math.pi) * 0.11
        glow = math.sin(p * math.pi)
    else:
        # Diastolic slow relaxation
        p = (phase - 0.42) / 0.58
        beat = math.sin(p * math.pi * 0.5) * 0.04 * (1.0 - p)
        glow = 0.1

    # Heart position & slight 3D hover
    scale_x = 1.0 + beat
    scale_y = 1.0 + beat * 1.15
    rot = beat * 12.0 # Torsional twisting of the apex during contraction
    
    cx = width / 2
    cy = height / 2 + 10 + math.sin(t * 1.5) * 3

    # Pulse intensity for coronary arteries
    pulse_color = f"rgba(255, {int(90 + glow * 150)}, {int(100 + glow * 140)}, {0.6 + glow * 0.4})"

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="60%" stop-color="#f1f5f9" />
      <stop offset="100%" stop-color="#e2e8f0" />
    </radialGradient>
    <linearGradient id="ribGradL" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.2" />
      <stop offset="50%" stop-color="#94a3b8" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#e2e8f0" stop-opacity="0.6" />
    </linearGradient>
    <linearGradient id="ribGradR" x1="100%" y1="0%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.2" />
      <stop offset="50%" stop-color="#94a3b8" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#e2e8f0" stop-opacity="0.6" />
    </linearGradient>
    <radialGradient id="ventricleGrad" cx="40%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#ff3355" />
      <stop offset="35%" stop-color="#d90429" />
      <stop offset="70%" stop-color="#9b001a" />
      <stop offset="100%" stop-color="#54000b" />
    </radialGradient>
    <radialGradient id="leftVentricleGrad" cx="60%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#e61f43" />
      <stop offset="40%" stop-color="#ba0022" />
      <stop offset="85%" stop-color="#700014" />
      <stop offset="100%" stop-color="#42000c" />
    </radialGradient>
    <linearGradient id="aortaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff4d6d" />
      <stop offset="30%" stop-color="#c9184a" />
      <stop offset="75%" stop-color="#800f2f" />
      <stop offset="100%" stop-color="#4a0418" />
    </linearGradient>
    <linearGradient id="paGrad" x1="0%" y1="0%" x2="100%" y2="80%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="40%" stop-color="#2563eb" />
      <stop offset="75%" stop-color="#1e3a8a" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#0f172a" flood-opacity="0.18" />
    </filter>
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="{width}" height="{height}" fill="url(#bgGrad)" />

  <!-- Thoracic Ribcage & Spine Background Skeleton -->
  <g opacity="0.85">
    <!-- Spine column center shadow -->
    <rect x="{cx - 16}" y="20" width="32" height="{height - 40}" rx="16" fill="#cbd5e1" opacity="0.3" />
'''

    # Ribs arches
    for i in range(7):
        ry = 65 + i * 40
        w_span = 140 + i * 22
        th = 14 + i * 1.2
        svg += f'''
    <!-- Rib Pair {i} -->
    <path d="M {cx - 15} {ry} C {cx - 80} {ry - 12}, {cx - w_span} {ry + 20}, {cx - w_span - 30} {ry + 45}" 
          stroke="url(#ribGradL)" stroke-width="{th}" stroke-linecap="round" fill="none" />
    <path d="M {cx + 15} {ry} C {cx + 80} {ry - 12}, {cx + w_span} {ry + 20}, {cx + w_span + 30} {ry + 45}" 
          stroke="url(#ribGradR)" stroke-width="{th}" stroke-linecap="round" fill="none" />
'''

    svg += f'''
  </g>

  <!-- Animated Heart Group with Shadow & Pulse -->
  <g transform="translate({cx}, {cy}) scale({scale_x}, {scale_y}) rotate({rot}) translate(-{cx}, -{cy})" filter="url(#shadow)">
    
    <!-- 1. Superior Vena Cava (Right upper blue vein) -->
    <path d="M {cx - 48} {cy - 125} L {cx - 48} {cy - 65} Q {cx - 44} {cy - 45} {cx - 36} {cy - 35} L {cx - 20} {cy - 35} L {cx - 20} {cy - 125} Z" 
          fill="url(#paGrad)" />

    <!-- 2. Pulmonary Artery / Trunk (Deep blue crossing over front of aorta base) -->
    <path d="M {cx - 32} {cy - 75} C {cx - 32} {cy - 105}, {cx - 10} {cy - 110}, {cx + 25} {cy - 95} C {cx + 55} {cy - 80}, {cx + 70} {cy - 85}, {cx + 85} {cy - 100} L {cx + 80} {cy - 115} C {cx + 55} {cy - 105}, {cx + 35} {cy - 112}, {cx + 15} {cy - 125} C {cx - 15} {cy - 130}, {cx - 46} {cy - 105}, {cx - 46} {cy - 75} Z" 
          fill="url(#paGrad)" />
    <!-- Branch to left and right lungs -->
    <path d="M {cx - 35} {cy - 105} C {cx - 65} {cy - 115}, {cx - 85} {cy - 105}, {cx - 95} {cy - 95}" 
          stroke="url(#paGrad)" stroke-width="18" stroke-linecap="round" fill="none" />

    <!-- 3. Aortic Arch (Great scarlet curved vessel atop heart) -->
    <path d="M {cx - 12} {cy - 65} C {cx - 15} {cy - 120}, {cx + 25} {cy - 148}, {cx + 65} {cy - 135} C {cx + 90} {cy - 125}, {cx + 95} {cy - 85}, {cx + 85} {cy - 40} L {cx + 70} {cy - 40} C {cx + 78} {cy - 80}, {cx + 72} {cy - 110}, {cx + 55} {cy - 118} C {cx + 30} {cy - 128}, {cx + 0} {cy - 105}, {cx + 2} {cy - 65} Z" 
          fill="url(#aortaGrad)" />
    
    <!-- Three Brachiocephalic Arterial Branches from Arch -->
    <path d="M {cx + 15} {cy - 128} L {cx + 12} {cy - 155}" stroke="url(#aortaGrad)" stroke-width="12" stroke-linecap="round" />
    <path d="M {cx + 35} {cy - 134} L {cx + 35} {cy - 158}" stroke="url(#aortaGrad)" stroke-width="11" stroke-linecap="round" />
    <path d="M {cx + 55} {cy - 130} L {cx + 62} {cy - 153}" stroke="url(#aortaGrad)" stroke-width="10" stroke-linecap="round" />

    <!-- 4. Right Atrium -->
    <path d="M {cx - 45} {cy - 60} C {cx - 85} {cy - 45}, {cx - 85} {cy + 10}, {cx - 55} {cy + 30} C {cx - 35} {cy + 25}, {cx - 25} {cy - 20}, {cx - 45} {cy - 60} Z" 
          fill="#c9184a" />

    <!-- 5. Left Ventricle (Posterior & lateral bulk) -->
    <path d="M {cx - 5} {cy - 40} C {cx + 60} {cy - 50}, {cx + 95} {cy + 10}, {cx + 85} {cy + 60} C {cx + 75} {cy + 105}, {cx + 35} {cy + 135}, {cx - 5} {cy + 145} C {cx - 5} {cy + 90}, {cx - 5} {cy + 30}, {cx - 5} {cy - 40} Z" 
          fill="url(#leftVentricleGrad)" />

    <!-- 6. Right Ventricle (Anterior prominent muscular wall) -->
    <path d="M {cx - 55} {cy + 10} C {cx - 75} {cy + 35}, {cx - 65} {cy + 85}, {cx - 35} {cy + 125} C {cx - 20} {cy + 140}, {cx - 10} {cy + 145}, {cx - 5} {cy + 145} C {cx + 10} {cy + 95}, {cx + 5} {cy + 20}, {cx - 15} {cy - 35} C {cx - 35} {cy - 30}, {cx - 45} {cy - 15}, {cx - 55} {cy + 10} Z" 
          fill="url(#ventricleGrad)" />

    <!-- Fat pads & coronary sulcus -->
    <path d="M {cx - 20} {cy - 30} Q {cx + 15} {cy - 25} {cx + 65} {cy - 15}" 
          stroke="#fef08a" stroke-width="4" stroke-linecap="round" opacity="0.5" fill="none" />

    <!-- 7. Coronary Arterial Tree (Pulsing glowing vessels on myocardium) -->
    <g filter="url(#softGlow)">
      <!-- Left anterior descending artery (LAD) traversing down to apex -->
      <path d="M {cx - 5} {cy - 25} C {cx - 2} {cy + 10}, {cx + 12} {cy + 40}, {cx + 5} {cy + 75} C {cx - 2} {cy + 105}, {cx - 8} {cy + 125}, {cx - 5} {cy + 142}" 
            stroke="{pulse_color}" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <!-- Diagonal Branch 1 -->
      <path d="M {cx + 4} {cy + 30} C {cx + 25} {cy + 42}, {cx + 45} {cy + 60}, {cx + 55} {cy + 80}" 
            stroke="{pulse_color}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.85" />
      <!-- Diagonal Branch 2 -->
      <path d="M {cx + 5} {cy + 75} C {cx + 20} {cy + 88}, {cx + 32} {cy + 105}, {cx + 38} {cy + 118}" 
            stroke="{pulse_color}" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.75" />
      <!-- Right Coronary Artery Branches -->
      <path d="M {cx - 35} {cy - 5} C {cx - 45} {cy + 20}, {cx - 50} {cy + 55}, {cx - 35} {cy + 95}" 
            stroke="{pulse_color}" stroke-width="2.8" stroke-linecap="round" fill="none" opacity="0.85" />
      <path d="M {cx - 46} {cy + 35} C {cx - 30} {cy + 48}, {cx - 22} {cy + 65}, {cx - 15} {cy + 85}" 
            stroke="{pulse_color}" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.75" />
    </g>

    <!-- Muscle specular highlights -->
    <ellipse cx="{cx - 28}" cy="{cy + 40}" rx="18" ry="32" transform="rotate(-20 {cx - 28} {cy + 40})" fill="#ffffff" opacity="0.18" />
    <ellipse cx="{cx + 38}" cy="{cy + 30}" rx="16" ry="28" transform="rotate(25 {cx + 38} {cy + 30})" fill="#ffffff" opacity="0.15" />
    <ellipse cx="{cx + 50}" cy="{cy - 110}" rx="8" ry="20" transform="rotate(35 {cx + 50} {cy - 110})" fill="#ffffff" opacity="0.28" />

  </g>

  <!-- ECG / Rhythm Pulse HUD overlay in corner -->
  <g transform="translate(24, {height - 42})" opacity="0.85">
    <rect x="0" y="0" width="130" height="28" rx="6" fill="#0f172a" opacity="0.7" />
    <circle cx="14" cy="14" r="5" fill="#ef4444">
      <animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite" />
    </circle>
    <text x="26" y="18" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="11" font-weight="600">74 BPM SYSTOLE</text>
  </g>
</svg>'''
    return svg


def create_blood_stream_svg_frame(t, frame_idx, width=640, height=360):
    cx = width / 2
    cy = height / 2

    # Wall pulsation synchronized with cardiac pump
    pulse = math.sin(t * 7.8) * 6

    # 32 Cells with deterministic parameters
    num_cells = 28
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <defs>
    <!-- Blood vessel tunnel background: deep crimson at perimeter, bright red core -->
    <radialGradient id="vesselTunnel" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#ff2a4b" />
      <stop offset="35%" stop-color="#cc0028" />
      <stop offset="70%" stop-color="#7a0018" />
      <stop offset="100%" stop-color="#2d0008" />
    </radialGradient>
    <radialGradient id="plasmaGlow" cx="50%" cy="50%" r="30%">
      <stop offset="0%" stop-color="#ff6b85" stop-opacity="0.9" />
      <stop offset="60%" stop-color="#e0103a" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#800018" stop-opacity="0.0" />
    </radialGradient>
    
    <!-- Erythrocyte 3D biconcave disc shader -->
    <radialGradient id="rbcRim" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ff6b85" />
      <stop offset="30%" stop-color="#dc143c" />
      <stop offset="70%" stop-color="#9e001d" />
      <stop offset="95%" stop-color="#54000b" />
      <stop offset="100%" stop-color="#2e0006" />
    </radialGradient>
    <!-- Central concave dimple -->
    <radialGradient id="rbcDimple" cx="42%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#4a000c" />
      <stop offset="65%" stop-color="#7a0016" />
      <stop offset="95%" stop-color="#ba0022" />
      <stop offset="100%" stop-color="#e61f43" />
    </radialGradient>
    <filter id="rbcShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="2" dy="8" stdDeviation="6" flood-color="#200005" flood-opacity="0.55" />
    </filter>
  </defs>

  <!-- Arterial lumen backdrop -->
  <rect width="{width}" height="{height}" fill="url(#vesselTunnel)" />

  <!-- Vessel wall muscular rings & lumen perspective lines -->
  <g opacity="0.35">
'''

    # Expanding concentric tunnel rings giving 3D forward motion
    for ring_i in range(8):
        ring_phase = (t * 0.7 + ring_i / 8) % 1.0
        ring_r = (ring_phase ** 1.8) * (max(width, height) * 0.75) + 15 + pulse
        ring_alpha = math.sin(ring_phase * math.pi) * 0.5
        svg += f'''
    <ellipse cx="{cx}" cy="{cy}" rx="{ring_r}" ry="{ring_r * 0.65}" 
             stroke="#ff4d6d" stroke-width="{3 + ring_phase * 6}" stroke-opacity="{ring_alpha}" fill="none" />
'''

    svg += f'''
  </g>

  <!-- Luminous central plasma tunnel core -->
  <ellipse cx="{cx}" cy="{cy}" rx="{80 + pulse}" ry="{55 + pulse * 0.7}" fill="url(#plasmaGlow)" />
'''

    # Cells sorted by Z depth from distant (z=1.0) to camera (z=0.0)
    cells_data = []
    for i in range(num_cells):
        # Pseudo-random properties based on i
        seed = i * 137.5
        base_angle = seed * 0.1
        radial_dist = 30 + (i % 6) * 32
        speed = 0.22 + (i % 5) * 0.05
        
        # Advance z toward camera
        z = (1.0 - (t * speed + i / num_cells)) % 1.0
        
        # Perspective projection
        scale = 1.0 / (z * 1.8 + 0.35)
        cell_x = cx + math.cos(base_angle + t * 0.4) * radial_dist * scale * 0.8
        cell_y = cy + math.sin(base_angle + t * 0.4) * (radial_dist * 0.7) * scale * 0.8
        
        # 3D rotation & tilt
        spin = t * (1.2 + (i % 4) * 0.5) + seed
        tilt = 0.45 + 0.4 * abs(math.sin(spin * 0.7))
        radius = (16 + (i % 4) * 6) * scale * 0.32
        
        cells_data.append((z, cell_x, cell_y, radius, spin, tilt, i))

    # Sort so farthest are drawn first
    cells_data.sort(key=lambda item: item[0], reverse=True)

    for z, cell_x, cell_y, r, spin, tilt, idx in cells_data:
        if r < 3:
            continue
        # Alpha based on camera proximity
        alpha = min(1.0, (1.0 - z * 0.4))
        rot_deg = (spin * 180 / math.pi) % 360
        
        # Filter applied to foreground cells
        filter_attr = ' filter="url(#rbcShadow)"' if z < 0.6 else ''

        svg += f'''
  <!-- Erythrocyte #{idx} (z={z:.2f}) -->
  <g transform="translate({cell_x:.1f}, {cell_y:.1f}) rotate({rot_deg:.1f}) scale(1.0, {tilt:.2f})" opacity="{alpha:.2f}"{filter_attr}>
    <!-- Outer toroidal rim -->
    <circle cx="0" cy="0" r="{r:.1f}" fill="url(#rbcRim)" />
    <!-- Inner concave central depression -->
    <circle cx="0" cy="0" r="{r * 0.55:.1f}" fill="url(#rbcDimple)" opacity="0.85" />
    <!-- Crescent specular light along rim -->
    <ellipse cx="{-r * 0.25:.1f}" cy="{-r * 0.25:.1f}" rx="{r * 0.4:.1f}" ry="{r * 0.2:.1f}" 
             transform="rotate(-25)" fill="#ffccd5" opacity="{0.4 + (1.0 - z) * 0.35:.2f}" />
  </g>
'''

    # Floating luminous micro plasma particles
    for p_i in range(12):
        pz = (1.0 - (t * 0.45 + p_i / 12)) % 1.0
        p_scale = 1.0 / (pz * 2.0 + 0.3)
        p_angle = p_i * 0.6 + t * 0.8
        px = cx + math.cos(p_angle) * (60 + p_i * 18) * p_scale * 0.75
        py = cy + math.sin(p_angle) * (45 + p_i * 12) * p_scale * 0.75
        pr = max(1.5, 3.5 * p_scale * 0.4)
        svg += f'''
  <circle cx="{px:.1f}" cy="{py:.1f}" r="{pr:.1f}" fill="#ff8da1" opacity="{0.7 - pz * 0.4:.2f}" />
'''

    # Velocity / Flow HUD overlay in corner
    svg += f'''
  <g transform="translate(24, {height - 42})" opacity="0.85">
    <rect x="0" y="0" width="165" height="28" rx="6" fill="#0f172a" opacity="0.75" />
    <circle cx="14" cy="14" r="5" fill="#f43f5e" />
    <text x="26" y="18" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="11" font-weight="600">LAMINAR FLOW: 48 cm/s</text>
  </g>
</svg>'''
    return svg


def render_all_videos():
    fps = 24
    duration = 9
    total_frames = fps * duration

    os.makedirs("public/videos", exist_ok=True)
    
    # Render Heart Video
    tmp_heart_dir = "/tmp/frames_heart"
    if os.path.exists(tmp_heart_dir):
        shutil.rmtree(tmp_heart_dir)
    os.makedirs(tmp_heart_dir, exist_ok=True)

    print(f"Writing {total_frames} SVG frames for Beating Heart...")
    for i in range(total_frames):
        t = i / fps
        svg_content = create_heart_svg_frame(t, i)
        with open(f"{tmp_heart_dir}/{i:04d}.svg", "w") as f:
            f.write(svg_content)

    heart_mp4 = "public/videos/beating_heart.mp4"
    print("Encoding Heart MP4 with ffmpeg...")
    subprocess.run([
        "ffmpeg", "-y",
        "-r", str(fps),
        "-i", f"{tmp_heart_dir}/%04d.svg",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        heart_mp4
    ], check=True)
    shutil.rmtree(tmp_heart_dir)
    print("Heart video finished:", heart_mp4)

    # Render Blood Stream Video
    tmp_blood_dir = "/tmp/frames_blood"
    if os.path.exists(tmp_blood_dir):
        shutil.rmtree(tmp_blood_dir)
    os.makedirs(tmp_blood_dir, exist_ok=True)

    print(f"Writing {total_frames} SVG frames for Blood Stream...")
    for i in range(total_frames):
        t = i / fps
        svg_content = create_blood_stream_svg_frame(t, i)
        with open(f"{tmp_blood_dir}/{i:04d}.svg", "w") as f:
            f.write(svg_content)

    blood_mp4 = "public/videos/blood_stream.mp4"
    print("Encoding Blood Stream MP4 with ffmpeg...")
    subprocess.run([
        "ffmpeg", "-y",
        "-r", str(fps),
        "-i", f"{tmp_blood_dir}/%04d.svg",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        blood_mp4
    ], check=True)
    shutil.rmtree(tmp_blood_dir)
    print("Blood Stream video finished:", blood_mp4)

if __name__ == "__main__":
    render_all_videos()
