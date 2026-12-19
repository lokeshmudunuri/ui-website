export interface PhotoCredit {
  file: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  provider: 'Pexels' | 'Wikimedia Commons' | 'Flickr' | 'WordPress Photo Directory';
}

export const PHOTO_CREDITS: PhotoCredit[] = [
  { file: 'dish-paneer-tikka.jpg', title: 'Paneer tikka', author: 'Craversbooty', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Paneer_tikka_.jpg', provider: 'Wikimedia Commons' },
  { file: 'dish-tandoori-chicken.jpg', title: 'Tandoori chicken Indian', author: 'pelican', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tandoori_chicken_Indian.jpg', provider: 'Wikimedia Commons' },
  { file: 'dish-thali.jpg', title: 'Indian Thali 2', author: 'Pratha Bopche', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Indian_Thali_2.jpg', provider: 'Wikimedia Commons' },
  { file: 'dish-jeera-rice.jpg', title: 'Jeera rice with peas', author: 'GrishmaRavi', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jeera_rice_with_peas.JPG', provider: 'Wikimedia Commons' },
  { file: 'dish-dal-makhani.jpg', title: 'Creamy Lentils (Dal Makhani)', author: 'rovingI', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', sourceUrl: 'https://www.flickr.com/photos/70522326@N00/2239000538', provider: 'Flickr' },
  { file: 'dish-gulab-jamun.jpg', title: 'gulab jamun (2)', author: 'Joelk75', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', sourceUrl: 'https://www.flickr.com/photos/75001512@N00/4120363635', provider: 'Flickr' },
  { file: 'dish-masala-chai.jpg', title: 'Masala Chai tea from Samovar', author: 'karaemurphy', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', sourceUrl: 'https://www.flickr.com/photos/21222022@N03/4700888947', provider: 'Flickr' },
  { file: 'dish-mango-lassi.jpg', title: 'Mango Lassi', author: 'mdid', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', sourceUrl: 'https://www.flickr.com/photos/58246614@N00/3337098232', provider: 'Flickr' },
  { file: 'dish-chole-bhature.jpg', title: 'Chhola Bhatura', author: 'Hemant Kumar Chhapoliya', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://wordpress.org/photos/photo/72265bde74/', provider: 'WordPress Photo Directory' },
];

export const PEXELS_CREDIT =
  'Additional placeholder photographs are sourced from Pexels under the Pexels License (free to use).';
