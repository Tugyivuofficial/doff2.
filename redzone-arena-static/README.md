# RedZone Arena — Deploy Ready Static Website

Энэ хувилбар нь Vercel дээр build алдаа гаргахгүй байх зорилгоор **pure HTML/CSS/JS**-ээр хийсэн. `npm install`, `next build`, Supabase env шаардлагагүй.

## Deploy хийх
1. GitHub дээр шинэ repo нээнэ.
2. Энэ folder доторх `index.html`, `assets/`, `README.md`-г upload хийнэ.
3. Vercel → Add New Project → repo сонгоно.
4. Framework Preset: **Other** эсвэл автоматаар Static гэж орно.
5. Build Command: хоосон
6. Output Directory: `.`
7. Deploy дарна.

## Discord link солих
`assets/app.js` файл дотор:
```js
const DISCORD_INVITE = 'https://discord.gg/yourserver';
```
гэдгийг өөрийн Discord invite link болгож солино.

## Анхаарах зүйл
Энэ нь эхний алдаагүй demo/version. Team, match, result нь browser-ийн localStorage дээр хадгалагдана. Дараа нь Supabase/Firebase холбоод бүх хэрэглэгчид нэг database ашигладаг болгож болно.
