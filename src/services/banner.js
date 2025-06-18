import api from "../Api/api";


export const createBanner = async (bannerData) => {
  try {
    const response = await api.post(`/banners`, bannerData)
    return response.data.data
  } catch (error) {
    console.error(error);
  }
}

export const updateCategory = async (id,categoryData) => {
    try {
      const response = await api.put(`/banner/${id}`, categoryData)
      return response.data.data
    } catch (error) {
      console.error(error);
    }}
  
  
    export const getCategoryById = async (id) => {
      try {
        const response = await api.get(`/banner/${id}`)
        return response.data.data
      } catch (error) {
        console.error(error);
      }
    }