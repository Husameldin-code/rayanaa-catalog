-- Rayanaa initial Supabase schema and catalog seed
-- Safe to run once in Supabase SQL Editor. Existing website files are not modified.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_rayanaa_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_rayanaa_admin() from public;
grant execute on function public.is_rayanaa_admin() to anon, authenticated;

create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  sort_order integer not null default 0,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  status text not null default 'draft',
  sort_order integer not null default 0,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null,
  status text not null default 'new',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists products_status_order_idx on public.products(status, sort_order);
create index if not exists categories_order_idx on public.categories(sort_order);
create index if not exists inquiries_created_at_idx on public.inquiries(created_at desc);

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.inquiries enable row level security;

drop policy if exists "Admins can read admin list" on public.admin_users;
create policy "Admins can read own admin record"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
on public.categories for select to anon, authenticated using (true);

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
on public.categories for all to authenticated
using (public.is_rayanaa_admin())
with check (public.is_rayanaa_admin());

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
on public.products for select to anon, authenticated
using (status not in ('hidden', 'draft'));

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
on public.products for all to authenticated
using (public.is_rayanaa_admin())
with check (public.is_rayanaa_admin());

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
on public.site_settings for all to authenticated
using (public.is_rayanaa_admin())
with check (public.is_rayanaa_admin());

drop policy if exists "Anyone can submit inquiry" on public.inquiries;
create policy "Anyone can submit inquiry"
on public.inquiries for insert to anon, authenticated
with check (true);

drop policy if exists "Admins read inquiries" on public.inquiries;
create policy "Admins read inquiries"
on public.inquiries for select to authenticated
using (public.is_rayanaa_admin());

drop policy if exists "Admins update inquiries" on public.inquiries;
create policy "Admins update inquiries"
on public.inquiries for update to authenticated
using (public.is_rayanaa_admin())
with check (public.is_rayanaa_admin());

-- Initial catalog import. Existing JSON fields are preserved in data.
insert into public.categories (id, slug, sort_order, data) values
('frozen-vegetables', 'frozen-vegetables', 8, '{"id":"frozen-vegetables","slug":"frozen-vegetables","image":"","order":8,"descAr":"خضار مجمد سريعاً يحافظ على لونه وقوامه.","descEn":"Quick-frozen vegetables that keep their colour and bite.","nameAr":"الخضار المجمدة","nameEn":"Frozen Vegetables","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('tahini', 'tahini', 5, '{"id":"tahini","slug":"tahini","image":"","order":5,"descAr":"معجون سمسم مطحون بطعم جوزي نقي.","descEn":"Ground sesame paste with a clean, nutty finish.","nameAr":"الطحينة","nameEn":"Tahini","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('herbs-spices', 'herbs-spices', 6, '{"id":"herbs-spices","slug":"herbs-spices","image":"","order":6,"descAr":"أعشاب مجففة وتوابل للطهي بنكهة ثابتة.","descEn":"Dried herbs and culinary spices for consistent flavour.","nameAr":"الأعشاب والتوابل","nameEn":"Herbs & Spices","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('pulses', 'pulses', 2, '{"id":"pulses","slug":"pulses","image":"","order":2,"descAr":"عدس وحمص وفاصولياء وبازلاء — مختارة ومنقّاة.","descEn":"Lentils, chickpeas, beans and peas — selected and cleaned.","nameAr":"البقوليات","nameEn":"Pulses","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('sesame-oil', 'sesame-oil', 3, '{"id":"sesame-oil","slug":"sesame-oil","image":"","order":3,"descAr":"زيت سمسم ناعم وعطري للطهي والتتبيل.","descEn":"Smooth, aromatic sesame oil for cooking and dressing.","nameAr":"زيت السمسم","nameEn":"Sesame Oil","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('frozen-fruits', 'frozen-fruits', 9, '{"id":"frozen-fruits","slug":"frozen-fruits","image":"","order":9,"descAr":"توت وخلطات فواكه مجمدة قريبة من وقت الحصاد.","descEn":"Berries and fruit mixes frozen close to harvest.","nameAr":"الفواكه المجمدة","nameEn":"Frozen Fruits","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('peanut-butter', 'peanut-butter', 7, '{"id":"peanut-butter","slug":"peanut-butter","image":"","order":7,"descAr":"زبدة فول سوداني كريمية ومقرمشة بأحجام تجزئة وبالجملة.","descEn":"Creamy and crunchy peanut spreads in retail and bulk formats.","nameAr":"زبدة الفول السوداني","nameEn":"Peanut Butter","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('canned-foods', 'canned-foods', 1, '{"id":"canned-foods","slug":"canned-foods","image":"","order":1,"descAr":"خضار وبقول وفواكه جاهزة للاستخدام، معبأة في أفضل حالاتها.","descEn":"Ready-to-use vegetables, beans and fruits, packed at their best.","nameAr":"الأطعمة المعلبة","nameEn":"Canned Foods","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb),
('olive-oil', 'olive-oil', 4, '{"id":"olive-oil","slug":"olive-oil","image":"","order":4,"descAr":"زيوت زيتون معصورة على البارد للمطبخ والمائدة.","descEn":"Cold-pressed olive oils for the kitchen and the table.","nameAr":"زيت الزيتون","nameEn":"Olive Oil","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2"}'::jsonb)
on conflict (id) do nothing;

insert into public.products (id, slug, status, sort_order, data) values
('frozen-green-peas', 'frozen-green-peas', 'published', 21, '{"id":"frozen-green-peas","slug":"frozen-green-peas","image":"","order":21,"descAr":"بازلاء خضراء حلوة، مجمدة سريعاً عند الحصاد.","descEn":"Sweet green peas, quick-frozen at harvest.","nameAr":"بازلاء مجمدة","nameEn":"Frozen Green Peas","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ مجمداً. لا يُعاد تجميده بعد الذوبان.","storageEn":"Keep frozen. Do not refreeze after thawing.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس مجمدة وعلب كرتونية","packagingEn":"Frozen poly bags and cartons","categorySlug":"frozen-vegetables","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('canned-fruits', 'canned-fruits', 'published', 3, '{"id":"canned-fruits","slug":"canned-fruits","image":"","order":3,"descAr":"فواكه بالشراب للحلويات والمخابز وخدمات الطعام.","descEn":"Fruit in syrup for desserts, bakeries and food service.","nameAr":"فواكه معلبة","nameEn":"Canned Fruits","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة. يُحفظ في الثلاجة بعد الفتح.","storageEn":"Store in a cool, dry place, away from direct sunlight. Refrigerate after opening.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"عبوات معدنية وبرطمانات زجاجية — أحجام تجزئة وخدمات غذائية","packagingEn":"Tins and glass jars — retail and food-service formats","categorySlug":"canned-foods","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('dried-chickpeas', 'dried-chickpeas', 'published', 6, '{"id":"dried-chickpeas","slug":"dried-chickpeas","image":"","order":6,"descAr":"حمص جاف كامل للنقع والطهي البطيء.","descEn":"Whole dried chickpeas for soaking and slow cooking.","nameAr":"حمص جاف","nameEn":"Dried Chickpeas","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة.","storageEn":"Store in a cool, dry place, away from direct sunlight.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس وأكياس كبيرة — تجزئة وبالجملة","packagingEn":"Bags and sacks — retail and bulk","categorySlug":"pulses","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('peeled-tomatoes', 'peeled-tomatoes', 'published', 4, '{"id":"peeled-tomatoes","slug":"peeled-tomatoes","image":"","order":4,"descAr":"طماطم مقشرة كاملة — أساس للصلصات والطهي البطيء.","descEn":"Whole peeled tomatoes — a base for sauces and slow cooking.","nameAr":"طماطم مقشرة","nameEn":"Peeled Tomatoes","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":true,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة. يُحفظ في الثلاجة بعد الفتح.","storageEn":"Store in a cool, dry place, away from direct sunlight. Refrigerate after opening.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"عبوات معدنية وبرطمانات زجاجية — أحجام تجزئة وخدمات غذائية","packagingEn":"Tins and glass jars — retail and food-service formats","categorySlug":"canned-foods","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('dried-oregano', 'dried-oregano', 'published', 14, '{"id":"dried-oregano","slug":"dried-oregano","image":"","order":14,"descAr":"أوراق أوريغانو مجففة عطرية للبيتزا والمشاوي والتتبيلات.","descEn":"Fragrant dried oregano leaves for pizzas, grills and marinades.","nameAr":"أوريغانو مجفف","nameEn":"Dried Oregano","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة.","storageEn":"Store in a cool, dry place, away from direct sunlight.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس وبرطمانات وعلب","packagingEn":"Pouches, jars and cartons","categorySlug":"herbs-spices","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('hulled-tahini', 'hulled-tahini', 'published', 13, '{"id":"hulled-tahini","slug":"hulled-tahini","image":"","order":13,"descAr":"طحينة أفتح لوناً من بذور سمسم مقشّرة.","descEn":"Lighter tahini made from hulled sesame seeds.","nameAr":"طحينة مقشّرة","nameEn":"Hulled Tahini","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف. يُحرّك قبل الاستخدام ويُحفظ في الثلاجة بعد الفتح.","storageEn":"Store in a cool, dry place. Stir before use; refrigerate after opening.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"برطمانات زجاجية ودلاء","packagingEn":"Glass jars and pails","categorySlug":"tahini","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('classic-olive-oil', 'classic-olive-oil', 'published', 11, '{"id":"classic-olive-oil","slug":"classic-olive-oil","image":"","order":11,"descAr":"زيت زيتون للاستخدام اليومي في الطهي وخدمات الطعام.","descEn":"An everyday olive oil for cooking and food service.","nameAr":"زيت زيتون كلاسيكي","nameEn":"Classic Olive Oil","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد ومظلم. تُغلق الزجاجة بعد الاستخدام.","storageEn":"Store in a cool, dark place. Keep the bottle closed after use.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"زجاجات زجاجية وتنكات","packagingEn":"Glass bottles and tins","categorySlug":"olive-oil","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('dried-white-beans', 'dried-white-beans', 'published', 7, '{"id":"dried-white-beans","slug":"dried-white-beans","image":"","order":7,"descAr":"فاصولياء بيضاء متماسكة لليخنات والطواجن والسلطات.","descEn":"Firm white beans for stews, casseroles and salads.","nameAr":"فاصولياء بيضاء جافة","nameEn":"Dried White Beans","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة.","storageEn":"Store in a cool, dry place, away from direct sunlight.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس وأكياس كبيرة — تجزئة وبالجملة","packagingEn":"Bags and sacks — retail and bulk","categorySlug":"pulses","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('frozen-mixed-vegetables', 'frozen-mixed-vegetables', 'published', 19, '{"id":"frozen-mixed-vegetables","slug":"frozen-mixed-vegetables","image":"","order":19,"descAr":"بازلاء وذرة وجزر وفاصولياء، مجمدة سريعاً للمطابخ.","descEn":"Peas, corn, carrots and beans, quick-frozen for kitchens.","nameAr":"خضار مشكلة مجمدة","nameEn":"Frozen Mixed Vegetables","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":true,"specSheet":"","storageAr":"يُحفظ مجمداً. لا يُعاد تجميده بعد الذوبان.","storageEn":"Keep frozen. Do not refreeze after thawing.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس مجمدة وعلب كرتونية","packagingEn":"Frozen poly bags and cartons","categorySlug":"frozen-vegetables","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('frozen-mixed-berries', 'frozen-mixed-berries', 'published', 23, '{"id":"frozen-mixed-berries","slug":"frozen-mixed-berries","image":"","order":23,"descAr":"خلطة توت للمخبوزات ومنتجات الألبان والمشروبات.","descEn":"A mix of berries for pastry, dairy and beverage use.","nameAr":"توت مشكل مجمد","nameEn":"Frozen Mixed Berries","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ مجمداً. لا يُعاد تجميده بعد الذوبان.","storageEn":"Keep frozen. Do not refreeze after thawing.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس مجمدة وعلب كرتونية","packagingEn":"Frozen poly bags and cartons","categorySlug":"frozen-fruits","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('frozen-raspberries', 'frozen-raspberries', 'published', 24, '{"id":"frozen-raspberries","slug":"frozen-raspberries","image":"","order":24,"descAr":"توت عليق كامل للحلويات والقوائم المميزة.","descEn":"Whole raspberries for patisserie and premium menus.","nameAr":"توت العليق المجمد","nameEn":"Frozen Raspberries","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ مجمداً. لا يُعاد تجميده بعد الذوبان.","storageEn":"Keep frozen. Do not refreeze after thawing.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس مجمدة وعلب كرتونية","packagingEn":"Frozen poly bags and cartons","categorySlug":"frozen-fruits","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('creamy-peanut-butter', 'creamy-peanut-butter', 'published', 17, '{"id":"creamy-peanut-butter","slug":"creamy-peanut-butter","image":"","order":17,"descAr":"زبدة فول سوداني ناعمة للفطور والاستخدام في المخابز.","descEn":"Smooth peanut spread for breakfast and bakery use.","nameAr":"زبدة فول سوداني كريمية","nameEn":"Creamy Peanut Butter","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":true,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف. يُحرّك قبل الاستخدام في حال الانفصال الطبيعي.","storageEn":"Store in a cool, dry place. Stir before use if natural separation occurs.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"برطمانات زجاجية","packagingEn":"Glass jars","categorySlug":"peanut-butter","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('sesame-oil', 'sesame-oil', 'published', 9, '{"id":"sesame-oil","slug":"sesame-oil","image":"","order":9,"descAr":"زيت سمسم عطري للطهي والتتبيل واللمسات الأخيرة.","descEn":"Aromatic sesame oil for cooking, dressings and finishing.","nameAr":"زيت السمسم","nameEn":"Sesame Oil","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد ومظلم. تُغلق الزجاجة بعد الاستخدام.","storageEn":"Store in a cool, dark place. Keep the bottle closed after use.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"زجاجات زجاجية وتنكات","packagingEn":"Glass bottles and tins","categorySlug":"sesame-oil","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('canned-chickpeas', 'canned-chickpeas', 'published', 1, '{"id":"canned-chickpeas","slug":"canned-chickpeas","image":"","order":1,"descAr":"حمص جاهز للاستخدام للحمص واليخنات والسلطات.","descEn":"Ready-to-use chickpeas for hummus, stews and salads.","nameAr":"حمص معلّب","nameEn":"Canned Chickpeas","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة. يُحفظ في الثلاجة بعد الفتح.","storageEn":"Store in a cool, dry place, away from direct sunlight. Refrigerate after opening.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"عبوات معدنية وبرطمانات زجاجية — أحجام تجزئة وخدمات غذائية","packagingEn":"Tins and glass jars — retail and food-service formats","categorySlug":"canned-foods","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('crunchy-peanut-butter', 'crunchy-peanut-butter', 'published', 18, '{"id":"crunchy-peanut-butter","slug":"crunchy-peanut-butter","image":"","order":18,"descAr":"زبدة فول سوداني بقطع واضحة لملمس أغنى.","descEn":"Peanut spread with visible pieces for texture.","nameAr":"زبدة فول سوداني مقرمشة","nameEn":"Crunchy Peanut Butter","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف. يُحرّك قبل الاستخدام في حال الانفصال الطبيعي.","storageEn":"Store in a cool, dry place. Stir before use if natural separation occurs.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"برطمانات زجاجية","packagingEn":"Glass jars","categorySlug":"peanut-butter","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('red-lentils', 'red-lentils', 'published', 5, '{"id":"red-lentils","slug":"red-lentils","image":"","order":5,"descAr":"عدس أحمر منقّى يطهى بسهولة للحساء والدال.","descEn":"Cleaned red lentils that cook down smoothly for soups and dal.","nameAr":"عدس أحمر","nameEn":"Red Lentils","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":true,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة.","storageEn":"Store in a cool, dry place, away from direct sunlight.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس وأكياس كبيرة — تجزئة وبالجملة","packagingEn":"Bags and sacks — retail and bulk","categorySlug":"pulses","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('frozen-green-beans', 'frozen-green-beans', 'published', 20, '{"id":"frozen-green-beans","slug":"frozen-green-beans","image":"","order":20,"descAr":"فاصولياء خضراء كاملة تحافظ على قوامها بعد الطهي.","descEn":"Whole green beans that hold their bite after cooking.","nameAr":"فاصولياء خضراء مجمدة","nameEn":"Frozen Green Beans","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ مجمداً. لا يُعاد تجميده بعد الذوبان.","storageEn":"Keep frozen. Do not refreeze after thawing.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس مجمدة وعلب كرتونية","packagingEn":"Frozen poly bags and cartons","categorySlug":"frozen-vegetables","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('frozen-strawberries', 'frozen-strawberries', 'published', 22, '{"id":"frozen-strawberries","slug":"frozen-strawberries","image":"","order":22,"descAr":"فراولة كاملة للحلويات والعصائر والكوكتيلات.","descEn":"Whole strawberries for desserts, smoothies and juice bars.","nameAr":"فراولة مجمدة","nameEn":"Frozen Strawberries","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ مجمداً. لا يُعاد تجميده بعد الذوبان.","storageEn":"Keep frozen. Do not refreeze after thawing.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس مجمدة وعلب كرتونية","packagingEn":"Frozen poly bags and cartons","categorySlug":"frozen-fruits","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('culinary-herb-mix', 'culinary-herb-mix', 'published', 15, '{"id":"culinary-herb-mix","slug":"culinary-herb-mix","image":"","order":15,"descAr":"خلطة متوازنة من الأعشاب المجففة للطهي اليومي.","descEn":"A balanced blend of dried herbs for everyday cooking.","nameAr":"خلطة أعشاب للطهي","nameEn":"Culinary Herb Mix","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة.","storageEn":"Store in a cool, dry place, away from direct sunlight.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس وبرطمانات وعلب","packagingEn":"Pouches, jars and cartons","categorySlug":"herbs-spices","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('extra-virgin-olive-oil', 'extra-virgin-olive-oil', 'published', 10, '{"id":"extra-virgin-olive-oil","slug":"extra-virgin-olive-oil","image":"","order":10,"descAr":"زيت زيتون معصور على البارد للتتبيل والتغميس واللمسات الأخيرة.","descEn":"Cold-pressed olive oil for dressing, dipping and finishing.","nameAr":"زيت زيتون بكر ممتاز","nameEn":"Extra Virgin Olive Oil","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":true,"specSheet":"","storageAr":"يُحفظ في مكان بارد ومظلم. تُغلق الزجاجة بعد الاستخدام.","storageEn":"Store in a cool, dark place. Keep the bottle closed after use.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"زجاجات زجاجية وتنكات","packagingEn":"Glass bottles and tins","categorySlug":"olive-oil","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('mixed-spices', 'mixed-spices', 'published', 16, '{"id":"mixed-spices","slug":"mixed-spices","image":"","order":16,"descAr":"خلطات توابل مطحونة للمشاوي والأرز واليخنات.","descEn":"Ground spice blends for grills, rice and stews.","nameAr":"توابل مشكلة","nameEn":"Mixed Spices","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة.","storageEn":"Store in a cool, dry place, away from direct sunlight.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس وبرطمانات وعلب","packagingEn":"Pouches, jars and cartons","categorySlug":"herbs-spices","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('dried-green-peas', 'dried-green-peas', 'published', 8, '{"id":"dried-green-peas","slug":"dried-green-peas","image":"","order":8,"descAr":"بازلاء جافة كاملة للحساء والأطباق التقليدية.","descEn":"Whole dried peas for soups and traditional dishes.","nameAr":"بازلاء خضراء جافة","nameEn":"Dried Green Peas","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة.","storageEn":"Store in a cool, dry place, away from direct sunlight.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"أكياس وأكياس كبيرة — تجزئة وبالجملة","packagingEn":"Bags and sacks — retail and bulk","categorySlug":"pulses","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('tahini', 'tahini', 'published', 12, '{"id":"tahini","slug":"tahini","image":"","order":12,"descAr":"معجون سمسم مطحون ناعم — أساس الحمص والصلصات.","descEn":"Smooth ground sesame paste — the base of hummus and dressings.","nameAr":"طحينة","nameEn":"Tahini","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":true,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف. يُحرّك قبل الاستخدام ويُحفظ في الثلاجة بعد الفتح.","storageEn":"Store in a cool, dry place. Stir before use; refrigerate after opening.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"برطمانات زجاجية ودلاء","packagingEn":"Glass jars and pails","categorySlug":"tahini","ingredientsAr":"","ingredientsEn":""}'::jsonb),
('canned-mixed-vegetables', 'canned-mixed-vegetables', 'published', 2, '{"id":"canned-mixed-vegetables","slug":"canned-mixed-vegetables","image":"","order":2,"descAr":"خلطة خضار عملية للحساء واليخنات والطهي السريع.","descEn":"A convenient vegetable mix for soups, stews and quick cooking.","nameAr":"خضار مشكلة معلبة","nameEn":"Canned Mixed Vegetables","status":"published","sizesAr":"قائمة العبوات متاحة عند الطلب","sizesEn":"Pack list available on request","featured":false,"specSheet":"","storageAr":"يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة. يُحفظ في الثلاجة بعد الفتح.","storageEn":"Store in a cool, dry place, away from direct sunlight. Refrigerate after opening.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","nutritionAr":"","nutritionEn":"","packagingAr":"عبوات معدنية وبرطمانات زجاجية — أحجام تجزئة وخدمات غذائية","packagingEn":"Tins and glass jars — retail and food-service formats","categorySlug":"canned-foods","ingredientsAr":"","ingredientsEn":""}'::jsonb)
on conflict (id) do nothing;

insert into public.site_settings (id, data)
values ('site', '{"id":"site","logo":"/rayanaa-logo.png","mapQuery":"","valuesAr":"الجودة أولاً\nاختيار دقيق\nالثبات\nتواصل صادق\nشراكة طويلة الأمد\nاحترام المائدة","valuesEn":"Quality first\nCareful selection\nConsistency\nHonest communication\nLong-term partnership\nRespect for the table","visionAr":"أن نكون اسماً غذائياً موثوقاً في الأسواق التي نخدمها، معروفين بتنوّع نتعامل معه بثبات.","visionEn":"To be a trusted food name across the markets we serve, known for variety handled with consistency.","addressAr":"","addressEn":"","heroImage":"/rayanaa-brand-campaign.png","heroSubAr":"اكتشف طيّب المنتجات الغذائية عالية الجودة، المختارة بعناية لتضيف النكهة والانتعاش والسهولة إلى كل مائدة.","heroSubEn":"Discover the goodness of quality food products, carefully selected to bring flavor, freshness and convenience to every table.","missionAr":"أن نوصل منتجات غذائية مختارة بعناية إلى الموائد والرفوف من خلال منتجات موثوقة ومعلومات واضحة وشراكات يُعتمد عليها.","missionEn":"To bring well-selected food products to tables and shelves through reliable products, clear information and dependable partnerships.","qualityAr":"يُختار كل منتج من أجل نكهته وقوامه وثباته، ويُفحص وفق المعيار الداخلي نفسه قبل أن يحمل اسم ريانا. وحيث تكون المواصفات الفنية مهمة لنشاطك، اسألنا وسنشارك ما هو متاح لذلك المنتج.","qualityEn":"Every product is selected for flavour, texture and consistency, and checked against the same internal standard before it carries the Rayanaa name. Where a technical specification matters to your business, ask us and we will share what is available for that product.","seoDescAr":"تقدّم ريانا المعلبات والبقوليات وزيت السمسم وزيت الزيتون والطحينة والأعشاب والتوابل وزبدة الفول السوداني والخضار والفواكه المجمدة. نرحّب باستفسارات الجملة والتوزيع والشراكات التجارية.","seoDescEn":"Rayanaa supplies canned foods, pulses, sesame and olive oil, tahini, herbs and spices, peanut butter, frozen vegetables and frozen fruits. Wholesale, distribution and business partnership inquiries welcome.","_createdBy":"bb62f1ff-010c-4bf5-a975-7524f1f706b2","aboutImage":"","heroImage2":"","seoTitleAr":"ريانا — معلبات وبقوليات وزيوت وطحينة ومجمدات","seoTitleEn":"Rayanaa — Canned Foods, Pulses, Oils, Tahini & Frozen Produce","aboutBodyAr":"ريانا علامة غذائية متنوعة تقوم على فكرة بسيطة: يمكن الوثوق بالمؤن والمجمدات عندما تُختار المنتجات وراءها بعناية. تشمل مجموعتنا المعلبات والبقوليات وزيت السمسم وزيت الزيتون والطحينة والأعشاب والتوابل وزبدة الفول السوداني والخضار المجمدة والفواكه المجمدة.","aboutBodyEn":"Rayanaa is a diversified food brand built around a simple idea: a pantry and a freezer can be trusted when the products behind them are chosen with care. Our range spans canned foods, pulses, sesame and olive oil, tahini, herbs and spices, peanut butter, frozen vegetables and frozen fruits.","customersAr":"نجيب على الأسئلة بدقة، ونرد على الاستفسارات بسرعة، ونبقى متاحين بعد الطلب. وبالنسبة لشركائنا التجاريين يعني ذلك التزامات واقعية وتواصلاً واضحاً في كل خطوة.","customersEn":"We answer questions properly, respond to inquiries quickly, and stay reachable after the order. For business partners that means realistic commitments and clear communication at every step.","heroTitleAr":"الخير في كل اختيار.","heroTitleEn":"Goodness in Every Choice.","introBodyAr":"ريانا علامة غذائية متنوعة تقدّم منتجات عالية الجودة في تسعة أقسام — المعلبات والبقوليات وزيت السمسم وزيت الزيتون والطحينة والأعشاب والتوابل وزبدة الفول السوداني والخضار المجمدة والفواكه المجمدة — كل منها مختار ليكون سهل الاستخدام وثابت الجودة.","introBodyEn":"Rayanaa is a diversified food brand offering quality products across nine food categories — canned foods, pulses, sesame oil, olive oil, tahini, herbs and spices, peanut butter, frozen vegetables and frozen fruits — each selected to be simple to use and consistent in quality.","aboutTitleAr":"شغفنا هو الطعام الجيّد.","aboutTitleEn":"Our Passion Is Good Food.","contactEmail":"","contactPhone":"","introTitleAr":"عالم من الخير تحت اسم واحد","introTitleEn":"A World of Goodness, Under One Name","philosophyAr":"الطعام الجيد يجب أن يكون سهل الاستخدام وثابت الجودة وصادقاً في وصف نفسه. نركّز على منتجات تستحق مكانها في الطهي اليومي — في مطبخ المنزل أو المطعم أو على رف المتجر.","philosophyEn":"Good food should be simple to use, consistent in quality and honest about what it is. We focus on products that earn a place in everyday cooking — in a home kitchen, a restaurant or on a retail shelf.","socialFacebook":"","socialLinkedin":"","contactWhatsapp":"","socialInstagram":""}'::jsonb)
on conflict (id) do nothing;

-- Public product images; only administrators can upload, change or delete files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rayanaa-media', 'rayanaa-media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif'];

drop policy if exists "Public can view Rayanaa media" on storage.objects;
create policy "Public can view Rayanaa media"
on storage.objects for select to anon, authenticated
using (bucket_id = 'rayanaa-media');

drop policy if exists "Rayanaa admins upload media" on storage.objects;
create policy "Rayanaa admins upload media"
on storage.objects for insert to authenticated
with check (bucket_id = 'rayanaa-media' and public.is_rayanaa_admin());

drop policy if exists "Rayanaa admins update media" on storage.objects;
create policy "Rayanaa admins update media"
on storage.objects for update to authenticated
using (bucket_id = 'rayanaa-media' and public.is_rayanaa_admin())
with check (bucket_id = 'rayanaa-media' and public.is_rayanaa_admin());

drop policy if exists "Rayanaa admins delete media" on storage.objects;
create policy "Rayanaa admins delete media"
on storage.objects for delete to authenticated
using (bucket_id = 'rayanaa-media' and public.is_rayanaa_admin());
