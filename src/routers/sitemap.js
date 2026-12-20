import { Router } from 'express';
import { TiresCollection } from '../db/models/tire.js';
import { createProductSlug } from '../utils/createProductSlug.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    // const SITE_URL = 'https://tire-store-client.vercel.app';
    const SITE_URL = 'https://tireswheels.com.ua';
    
    //Берем з MongoDB тільки _id і updatedAt - дата останнього оновлення (остальные поля не грузим для скорости)
    const tires = await TiresCollection.find({},
       '_id category title producer modelTire diskModel size updatedAt'
      ).lean(); //{} - «знайти всі товари», метод .lean() - повертає чисті JSON-об'єкти',

    // Список категорій з enum моделі tireSchema
    const categories = ['loader', 'industrial', 'agricultural', 'car', 'rims'];

    //стандартна шапка XML-документа, де видно що це карта сайта
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    // 1. Головна сторінка
    xml += `  <url>\n`;
    xml += `    <loc>${SITE_URL}/</loc>\n`; // повна точна адреса сторінки, яку робот повинен обійти
    xml += `    <changefreq>daily</changefreq>\n`; //підказка пошуковику, як часто змінюється контент на сторінці
    xml += `    <priority>1.0</priority>\n`; //відносна важливість сторінок усередині сайту (1.0 - головна, 0.9 - категорії, 0.8 - конкретні шини та диски)
    xml += `  </url>\n`;

    // 2. Сторінка категорій (/category/loader і т.д.)
    categories.forEach((cat) => {
      xml += `  <url>\n`;
      xml += `    <loc>${SITE_URL}/category/${cat}</loc>\n`;
      xml += `    <changefreq>daily</changefreq>\n`;
      xml += `    <priority>0.9</priority>\n`;
      xml += `  </url>\n`;
    });

    // 3. Сторінка усіх товарі (/product/:id)
    tires.forEach((tire) => {
      const dateObj = tire.updatedAt ? new Date(tire.updatedAt) : new Date();
        // дата останньої зміни товару (наприклад, 2026-11-13)
      const lastMod = dateObj.toISOString().split('T')[0]; //дата YYYY-MM-DD
      const slug = createProductSlug(tire);

      xml += `  <url>\n`;
      xml += `    <loc>${SITE_URL}/product/${slug}</loc>\n`;
      xml += `    <lastmod>${lastMod}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>0.8</priority>\n`;
      xml += `  </url>\n`;
    });

    xml += `</urlset>`;

    res.header('Content-Type', 'application/xml'); //!!!
    res.send(xml);
  } catch (error) {
    next(error);
  }
});

export default router;