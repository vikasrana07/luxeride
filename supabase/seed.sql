insert into public.cars (
  name,
  model,
  year,
  type,
  price_per_day,
  image_url,
  is_available,
  description,
  min_booking_amount,
  slug
)
values
  (
    'Porsche 911',
    'Carrera',
    2023,
    'Sports Car',
    500.00,
    'https://images.pexels.com/photos/1637859/pexels-photo-1637859.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    true,
    'Experience the thrill of driving a legendary sports car. The Porsche 911 Carrera offers unparalleled performance and timeless design.',
    250.00,
    lower(replace('Porsche 911-Carrera', ' ', '-'))
  ),
  (
    'Mercedes-Benz',
    'S-Class',
    2024,
    'Luxury',
    450.00,
    'https://images.pexels.com/photos/3764984/pexels-photo-3764984.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    true,
    'The pinnacle of luxury and comfort. The S-Class sets the standard for first-class travel with its cutting-edge technology and exquisite interior.',
    200.00,
    lower(replace('Mercedes-Benz-S-Class', ' ', '-'))
  ),
  (
    'Range Rover',
    'Velar',
    2023,
    'SUV',
    350.00,
    'https://images.pexels.com/photos/3786092/pexels-photo-3786092.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    false,
    'Combining avant-garde design with all-terrain capability. The Range Rover Velar is a statement of modern luxury and refinement.',
    null,
    lower(replace('Range Rover-Velar', ' ', '-'))
  ),
  (
    'Ford Mustang',
    'GT Convertible',
    2024,
    'Convertible',
    280.00,
    'https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    true,
    'Feel the wind in your hair with the iconic American muscle car. The Mustang GT Convertible delivers power, style, and an unforgettable open-air experience.',
    100.00,
    lower(replace('Ford Mustang-GT Convertible', ' ', '-'))
  ),
  (
    'Tesla Model 3',
    'Long Range',
    2023,
    'Sedan',
    200.00,
    'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    true,
    'The future of driving is here. The Tesla Model 3 combines performance, safety, and efficiency in a sleek, all-electric package.',
    null,
    lower(replace('Tesla Model 3-Long Range', ' ', '-'))
  ),
  (
    'Lamborghini Huracan',
    'Evo',
    2023,
    'Sports Car',
    800.00,
    'https://images.pexels.com/photos/3972755/pexels-photo-3972755.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    true,
    'Unleash the beast within. The Huracan Evo is a masterpiece of Italian engineering, offering breathtaking performance and head-turning design.',
    400.00,
    lower(replace('Lamborghini Huracan-Evo', ' ', '-'))
  );


INSERT INTO settings (currency, site_title, site_description, meta_keywords)
VALUES ('USD', 'LuxeRide Car Rentals', 'Premium rides at your fingertips.', 'cars, rentals, luxury');

