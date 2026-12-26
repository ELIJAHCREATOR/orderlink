-- OrderLink Nearby: business type and local delivery coverage.
alter table public.businesses
  add column if not exists business_type text not null default 'products'
    check (business_type in ('food','products')),
  add column if not exists city text,
  add column if not exists service_areas text[] not null default '{}';

create index if not exists businesses_country_city_idx
  on public.businesses (country, city);
create index if not exists businesses_type_idx
  on public.businesses (business_type);

-- Keep the existing country/currency signup behavior and save nearby-marketplace details.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  business_name text;
  business_slug text;
  selected_country text;
  selected_currency text;
  selected_type text;
  selected_city text;
  selected_areas text[];
begin
  selected_country := nullif(trim(new.raw_user_meta_data ->> 'country'), '');
  selected_currency := case selected_country
    when 'Algeria' then 'DZD' when 'Angola' then 'AOA' when 'Benin' then 'XOF'
    when 'Botswana' then 'BWP' when 'Burkina Faso' then 'XOF' when 'Burundi' then 'BIF'
    when 'Cabo Verde' then 'CVE' when 'Cameroon' then 'XAF' when 'Central African Republic' then 'XAF'
    when 'Chad' then 'XAF' when 'Comoros' then 'KMF' when 'Republic of the Congo' then 'XAF'
    when 'Democratic Republic of the Congo' then 'CDF' when 'Côte d’Ivoire' then 'XOF'
    when 'Djibouti' then 'DJF' when 'Egypt' then 'EGP' when 'Equatorial Guinea' then 'XAF'
    when 'Eritrea' then 'ERN' when 'Eswatini' then 'SZL' when 'Ethiopia' then 'ETB'
    when 'Gabon' then 'XAF' when 'The Gambia' then 'GMD' when 'Ghana' then 'GHS'
    when 'Guinea' then 'GNF' when 'Guinea-Bissau' then 'XOF' when 'Kenya' then 'KES'
    when 'Lesotho' then 'LSL' when 'Liberia' then 'LRD' when 'Libya' then 'LYD'
    when 'Madagascar' then 'MGA' when 'Malawi' then 'MWK' when 'Mali' then 'XOF'
    when 'Mauritania' then 'MRU' when 'Mauritius' then 'MUR' when 'Morocco' then 'MAD'
    when 'Mozambique' then 'MZN' when 'Namibia' then 'NAD' when 'Niger' then 'XOF'
    when 'Nigeria' then 'NGN' when 'Rwanda' then 'RWF' when 'São Tomé and Príncipe' then 'STN'
    when 'Senegal' then 'XOF' when 'Seychelles' then 'SCR' when 'Sierra Leone' then 'SLE'
    when 'Somalia' then 'SOS' when 'South Africa' then 'ZAR' when 'South Sudan' then 'SSP'
    when 'Sudan' then 'SDG' when 'Tanzania' then 'TZS' when 'Togo' then 'XOF'
    when 'Tunisia' then 'TND' when 'Uganda' then 'UGX' when 'Zambia' then 'ZMW'
    when 'Zimbabwe' then 'ZWG' else 'USD'
  end;
  selected_type := case when new.raw_user_meta_data ->> 'business_type' = 'food' then 'food' else 'products' end;
  selected_city := nullif(trim(new.raw_user_meta_data ->> 'city'), '');
  select coalesce(array_agg(trim(value)), '{}'::text[]) into selected_areas
    from jsonb_array_elements_text(coalesce(new.raw_user_meta_data -> 'service_areas', '[]'::jsonb)) as areas(area);

  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'phone');

  business_name := nullif(trim(new.raw_user_meta_data ->> 'business_name'), '');
  if business_name is not null then
    business_slug := trim(both '-' from regexp_replace(lower(business_name), '[^a-z0-9]+', '-', 'g'));
    if business_slug = '' then business_slug := 'shop'; end if;
    business_slug := business_slug || '-' || substr(new.id::text, 1, 6);
    insert into public.businesses
      (owner_id, name, slug, phone, whatsapp_number, country, currency, business_type, city, service_areas)
    values
      (new.id, business_name, business_slug, new.raw_user_meta_data ->> 'phone',
       new.raw_user_meta_data ->> 'phone', selected_country, selected_currency,
       selected_type, selected_city, selected_areas);
  end if;
  return new;
end;
$$;
