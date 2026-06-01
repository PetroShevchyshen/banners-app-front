export interface Banner {
  id: string;
  name: string;
  imageBase64: string;
  imageMimeType: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBannerPayload {
  name: string;
  imageBase64: string;
  imageMimeType: string;
}

export type BannersDB = {
  data: Banner[];
};

export interface UpdateBannerPayload extends Partial<CreateBannerPayload> {}
