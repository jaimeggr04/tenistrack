// Hand-picked Unsplash photos for the landing page. Hotlinked directly from
// images.unsplash.com (no API key needed for this) — the Unsplash License
// asks only for visible credit back to the photographer and Unsplash, which
// each caption in <ParallaxSection> provides via utm-tagged links.
export interface UnsplashPhoto {
  src: string;
  alt: string;
  photographer: string;
  username: string;
}

function unsplashUrl(id: string, params: string) {
  return `https://images.unsplash.com/${id}?${params}`;
}

const IMG_PARAMS = "auto=format&fit=crop&w=900&q=80";

export const ballPhoto: UnsplashPhoto = {
  src: unsplashUrl("photo-1587280501635-68a0e82cd5ff", IMG_PARAMS),
  alt: "Pelota de tenis sobre la línea de una pista, con su reflejo",
  photographer: "Todd Trapani",
  username: "ttrapani",
};

export const courtPhoto: UnsplashPhoto = {
  src: unsplashUrl("photo-1717869835053-bc3f150e105f", IMG_PARAMS),
  alt: "Vista aérea de una pista de tierra batida con sombra de árboles",
  photographer: "Maurits Bausenhart",
  username: "maur1ts",
};

export const actionPhoto: UnsplashPhoto = {
  src: unsplashUrl("photo-1686328266442-0ccc963402cf", IMG_PARAMS),
  alt: "Jugadora golpeando la bola con energía, rodeada de humo de color",
  photographer: "James Lewis",
  username: "jfhawke",
};
