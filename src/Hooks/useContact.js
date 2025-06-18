import { useEffect, useState } from "react";
import api from "../Api/api";

export const useContact = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get("/contacts");

        setData(response?.data.data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchData();
  }, []);

  console.log(data);

  return { contacts: data };
};
