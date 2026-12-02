# Emberfall project agents

## Project

เกม dark-fantasy RPG แบบ static HTML/CSS/JavaScript ไม่มี package manager หรือ build step ปัจจุบันเป็น Blackstar 2D v15: Canvas2D, desktop/mobile, GitHub Pages และ offline PWA

- ก่อนแก้โปรเจกต์ ให้อ่าน `.agents/skills/emberfall-studio/SKILL.md` และเลือกอ่าน reference เฉพาะงาน
- `game.js` เป็นเจ้าของ gameplay state; presentation อ่านผ่าน `window.EmberfallBridge.snapshot()`
- ยึด implementation และ `.github/workflows/validate-2d.yml` เป็นหลัก เอกสาร edition เก่าเป็นประวัติ โดยเฉพาะ README ที่ยังระบุ save v10 และเอกสารยุค 3D
- รายละเอียดตำแหน่งระบบและข้อควรรักษาอยู่ใน `.agents/skills/emberfall-studio/references/project-map.md`

## One controller

ให้ primary/root agent เป็น `studio_controller` เพียงตัวเดียว รับโจทย์ แบ่งงาน กำหนดเจ้าของไฟล์ ติดตาม dependency ตรวจผลรวม และรายงานผู้ใช้ ไม่ spawn controller ซ้ำ

ใช้ subagents สำหรับงานหลายระบบที่แยกกันได้ หรืองานที่ต้องมีผู้ตรวจอิสระ งานเล็กเฉพาะจุดให้ controller จัดการเอง รวมถึง cache-version bump ที่คู่กับ CSS เลือกเฉพาะบทบาทที่จำเป็น ไม่เปิดทุกตัวทุกครั้ง

| Agent | งาน | Model / reasoning |
| --- | --- | --- |
| `studio_controller` (primary) | คุม scope, architecture, integration และผลส่งมอบ | `gpt-6.2-astra` / high |
| `project_scout` | สำรวจ call sites, dependency, หลักฐานก่อนแก้; read-only | `gpt-6-luna` / high |
| `systems_designer` | combat/economy/progression/quest design และเอกสาร | `gpt-6.2-sol` / high |
| `gameplay_engineer` | gameplay, content implementation, save/migration ใน `game.js` | `gpt-6.2-sol` / high |
| `rendering_engineer` | Canvas2D, VFX, projection, performance/fallback | `gpt-6.2-sol` / high |
| `ui_ux_engineer` | HTML/CSS, accessibility, touch/keyboard และ mobile | `gpt-6.1-terra` / high |
| `qa_reviewer` | ตรวจ regression, save safety และ acceptance evidence; read-only | `gpt-6.2-astra` / high |
| `release_engineer` | service worker, manifest, static assets และ CI/Pages | `gpt-6.2-sol` / medium |

ค่าใช้งานจริงอยู่ใน `.codex/config.toml` และ `.codex/agents/*.toml` หากเปลี่ยน model ให้ปรับตารางนี้ด้วย วิธี dispatch/fallback อยู่ใน reference `coordination.md` ของ skill

## Ownership and integration

- controller ระบุ goal, allowed files, dependency, acceptance และ checks ทุกครั้งที่มอบงาน
- specialist ส่งผลกลับ controller และไม่ spawn ลูกต่อ
- ไฟล์หนึ่งมีผู้เขียนได้ครั้งละหนึ่งคน โดยเฉพาะ `game.js` รวมทั้ง `index.html` ห้ามแบ่งเขียนพร้อมกันแม้อยู่คนละฟังก์ชัน
- ทุกคนใช้ workspace ร่วมกัน รักษางานของผู้อื่นและขอ ownership เพิ่มจาก controller เมื่อจำเป็น
- ลำดับงานที่พึ่งกันต้องทำต่อกัน งานอ่าน/ตรวจที่เป็นอิสระจึงทำขนานได้ จำกัดไม่เกิน 3 specialists พร้อมกัน หรือน้อยกว่านั้นตาม runtime
- controller ตรวจ diff และหลักฐานก่อนรับ handoff รวมทั้งจัดการไฟล์เชื่อมต่อและ cache update ให้ครบ

## Project invariants

- รักษาเกม 2D, legacy canvas fallback, การเปิด `index.html` โดยตรง และ relative URLs สำหรับ Pages subpath
- รักษา script/CSS load order และ DOM IDs/data hooks ตรวจจาก `index.html` ก่อนเปลี่ยน
- `cinematic2d-v13.js` เป็น legacy ที่ตั้งใจไม่โหลด แต่ `cinematic2d-v13.css` ยังใช้งาน
- save ปัจจุบัน payload v11 รองรับ v3–11; keys คือ `emberfall-save-v3` และ `emberfall-save-backup-v15` ต้องมี migration เมื่อเปลี่ยน persisted IDs/schema และ reset ต้องล้างทั้งสอง key
- event การโจมตีเกิดหลัง core ยอมรับ action เท่านั้น; UI/VFX ไม่เป็นเจ้าของ resource/turn state
- runtime asset เปลี่ยนต้องตรวจ service-worker CORE และเปลี่ยน cache version เพื่อให้ offline clients ได้ไฟล์ชุดเดียวกัน
- คง reduced motion, contrast, keyboard focus, mobile overlay input lock และการใช้ real frame delta

## Verification and authorization

อ่าน `.agents/skills/emberfall-studio/references/verification.md` เพื่อเลือก checks ตามไฟล์ที่แก้ ใช้ CI เดิมเป็นฐานและ browser evidence สำหรับพฤติกรรมเกม/UI แยก passed, failed และ not run ให้ชัด

ทำงานที่ผู้ใช้สั่งและการแก้แบบย้อนกลับได้ต่อเนื่องภายในสิทธิ์ที่มี ขอข้อมูลเฉพาะสิ่งที่มีผลต่อการตัดสินใจและหาในโปรเจกต์ไม่ได้ ไม่เพิ่มขั้นอนุมัติทุกครั้งที่เขียนไฟล์ การ commit/push/publish ต้องอยู่ในขอบเขตที่ผู้ใช้สั่ง

## graphify

เมื่อผู้ใช้พิมพ์ `/graphify` ให้อ่าน installed graphify skill ก่อนทำอย่างอื่น ใช้ `~/.Codex/skills/graphify/SKILL.md` หรือค้น path ใน skill catalog หาก path นี้ไม่มี ถ้ามี graph เดิมให้ตรวจ freshness และใช้ช่วยค้น แต่ยืนยันข้อเท็จจริงกับ source ที่เกี่ยวข้อง

## No generated attribution in git

ห้ามเพิ่ม `Co-Authored-By: Codex ...`, `Codex-Session: ...`, `Generated with Codex/Claude/Anthropic` หรือข้อความ attribution ลักษณะเดียวกันใน commit, PR และเนื้อหาที่เผยแพร่ ห้าม rewrite history เพื่อลบของเดิมโดยไม่ยืนยันกับผู้ใช้ก่อน โดยเฉพาะ branch ที่ push/shared แล้ว
