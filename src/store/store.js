import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slices/userSlice";
import usersReducer from "./slices/usersSlice";
import categoryReducer from "./slices/categorySlice";
import productReducer from "./slices/productSlice";

const store = configureStore({
  reducer: {
    user: userReducer,
    category: categoryReducer,
    users: usersReducer,
    products: productReducer,
  },
});

export default store;
