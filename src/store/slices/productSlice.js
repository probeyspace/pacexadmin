import { createSlice } from "@reduxjs/toolkit";

const productSlice = createSlice({
  name: "products",
  initialState: null,
  reducers: {
    setProduct: (state, action) => {
      return action.payload;
    },
    addProduct: (state, action) => {
      state.products.push(action.payload);
    },
    deleteProduct: (state, action) => {
      state.products = state.products.filter((p) => p.id !== action.payload);
    },
  },
});

export const { setProduct, addProduct, deleteProduct } = productSlice.actions;

export default productSlice.reducer;
