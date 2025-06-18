import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setProduct } from "../store/slices/productSlice";
import api from "../Api/api";

export default function useProducts() {
  const dispatch = useDispatch();

  const products = useSelector((store) => store.products);

  const allProduct = async () => {
    const productRes = await api.get("/products/");

    dispatch(setProduct(productRes.data.data));
  };

  useEffect(() => {
    if (!products || products.length === 0) {
      allProduct();
    }
  }, [dispatch, products]);
}
