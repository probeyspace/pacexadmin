import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { allCategory } from "../store/slices/categorySlice";
import api from "../Api/api";

export const useCategory = () => {
  const dispatch = useDispatch();
  const categories = useSelector((store) => store.category);

  const getAllCategory = async () => {
    try {
      if (!categories) {
        const response = await api.get(`/category`);

        dispatch(allCategory(response.data.data));
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    getAllCategory();
  }, [categories, dispatch]);
};
