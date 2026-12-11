# מודלים מ-Hunyuan 3D

שימו כאן קבצי GLB שיצרתם ב-https://3d.hunyuan.tencent.com/ בשמות האלה,
והמשחק יחליף אוטומטית את הגוף המצויר של הלוחם במודל:

| לוחם  | שם הקובץ   |
|-------|------------|
| בלייז | blaze.glb  |
| טנק   | tank.glb   |
| נובה  | nova.glb   |
| ברונו | bruno.glb  |

טיפים ליצירה ב-Hunyuan:
- בקשו דמות עומדת בתנוחת T או A, גוף מלא, בסגנון קרטוני (למשל: "stylized cartoon MMA fighter, full body, T-pose, chunky proportions, bright colors, game character").
- ייצוא בפורמט **GLB**.
- אם המודל מסתובב לכיוון הלא נכון, שנו את `modelRotY` ב-game.js (למשל `Math.PI`).

אפשר גם לטעון GLB ישירות במסך בחירת הלוחם, בכפתור "טען מודל Hunyuan".

## שלד מ-Miora
אם קיים `<id>_rigged.glb` (מודל עם שלד מ-https://miora.design/3d/rigging), המשחק טוען אותו קודם
ומניע את העצמות של Miora. אם השלד פגום (למשל ידיים מוצלבות), המשחק עובר אוטומטית לשלד המובנה שלו.

הורדה מ-Miora: פורמט GLB, "Export skeleton" פעיל. הקובץ הגולמי ענק (~120MB), אז מכווצים אותו:

```
python tools\glb_shrink.py _rigged_raw\<id>.glb models\<id>_rigged.glb 1024 85
```
