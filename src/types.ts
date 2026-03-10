
export interface PortfolioItem {
  id: string;
  type: 'text' | 'image';
  content: string;
  title?: string;
}

export interface PortfolioGroup {
  id: string;
  name: string;
  items: PortfolioItem[];
}

export interface Category {
  id: string;
  name: string;
  groups: PortfolioGroup[];
}

export interface ArchiveEntry {
  id: string;
  mainPhoto: string;
  title: string;
  subPhotos: string[];
}

export interface PortfolioData {
  profile: {
    name: string;
    intro: string;
    email: string;
    phone: string;
  };
  story: string;
  archive: ArchiveEntry[];
  categories: Category[];
}
