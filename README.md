# Monita-26

Secret Santa веб апп. Frontend: index.html. Shared backend: apps-script/Code.gs (API v2).

## Existing deployment upgrade (өгөгдөл хадгална)

1. Одоо ашиглаж буй Google Sheets файл болон Apps Script төслийг баталгаажуул. Хүснэгтийн backup copy үүсгэ. Шинэ хоосон spreadsheet рүү шилжих хэрэггүй.
2. Тухайн spreadsheet: Extensions → Apps Script. Одоо ашиглаж буй төслийн Code.gs-ийг репогийн apps-script/Code.gs файлаар бүтнээр солино.
3. Project Settings → Script properties:
   - SPREADSHEET_ID: одоо ашиглаж буй Google Sheets URL дахь ID.
   - ADMIN_PASSCODE: дор хаяж 8 тэмдэгттэй шинэ нууц үг (хуучин public кодыг дахин бүү ашигла).
   - DRAW_SHEET_NAME: зөвхөн сугалааны tab Sheet1 биш бол тухайн tab-ын яг нэр.
4. Save. Deploy → Manage deployments → одоо ашиглаж буй deployment → Edit → New version → Execute as Me, Who has access Anyone → Deploy. Одоо ашиглаж буй /exec URL-г хэвээр үлдээ.
5. Сайтыг refresh хий. Шинэ нууц үгээр админд нэвтэр. API v2 байхгүй бол админ үйлдэл хаагдана.
6. Хоёр өөр browser/device дээр тест: сугалаагүй туршилтын хүн нэмэх, хасах; 3 секундийн polling + сүлжээний хугацааны дараа нөгөө төхөөрөмж шинэчлэгдэх ёстой.

## Data behavior
- Existing Sheet1 draw rows and PINs are preserved on initial upgrade. If Roster is missing, initialize it using original IDs plus IDs recovered from existing draw rows. Existing Roster is retained, including an intentionally empty roster.
- Removing a participant removes only draws where the participant is the giver or recipient; affected givers must redraw. Reset all removes draws only, not roster.
- Admin requests are checked against Script Properties and serialized using ScriptLock. Updates are confirmed by request ID and revision. Admin credentials are not stored in LocalStorage.
- Frontend polls a single endpoint every 3 seconds while visible; this is near-real-time, not WebSocket push.
- The current reveal-enabled API returns only draw-status IDs before the reveal date. A server-verified PIN retrieves an individual result; authenticated admins can still access private records. PINs are stored in the existing restricted Sheet; first-draw identity is still name-based and four-digit PINs remain weak. This is not a complete security audit.

## Checks
Frontend/backend JavaScript syntax checked; backend mocked in-memory tests: migration, add/remove, unauthorized reset, idempotent add, reset one/all, global setting, invalid drawer, leading-zero PIN, duplicate target. Live deployment and multi-device testing require the Apps Script redeploy above.

## Golden Monita rule correction
A Golden Monita is a reciprocal pair (A draws B, B draws A), not a self-draw. No new self-draws are allowed. Redeploy the existing Apps Script deployment using the latest Code.gs (matchingVersion 3). To repair legacy self-draws only, select `repairLegacySelfDraws` in the Apps Script editor and click Run once: it creates a hidden backup sheet, removes only invalid self-draw rows, recomputes reciprocal flags, and preserves all other draw targets and PINs. The affected participants create new PINs and redraw. Existing valid participants log in normally. The optional Golden Monita toggle permits or prevents new reciprocal pairs; existing valid pairs remain intact. The new frontend blocks new draws until matchingVersion 3 is deployed.

## Scheduled public reveal
- 2026-12-07 09:00 Asia/Ulaanbaatar, checked on server. `revealVersion:1` is required by the current frontend. All viewers see the public reveal on the next successful polling cycle; reciprocal pairs are grouped and pending participants are listed separately. Public snapshots never include PINs, before or after reveal.
- Replace the existing Apps Script Code.gs with the latest repository version and deploy a New version to the **existing** web app URL. Keep Script Properties and Sheets unchanged. Do not run repair or reset again. Refresh the website. Old deployed versions should be retired if separately accessible. Browser cache from previous versions cannot be retroactively revoked; the new frontend clears its old draw cache.
- Test without altering results: enter a known existing PIN, confirm only that participant's own result, check admin login and existing count. The public reveal should remain hidden before the scheduled time. No clock change on the phone can unlock the server-gated reveal.
- Mocked tests: 13 backend API checks and 8 frontend DOM-state checks pass; real-browser/live Apps Script checks require deployment.
