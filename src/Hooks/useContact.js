// import { useEffect, useState } from "react";
// import api from "../Api/api";

// export const useContact = () => {
//   const [data, setData] = useState(null);

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const response = await api.get("/contacts");

//         setData(response?.data.data);
//       } catch (error) {
//         console.log(error);
//       }
//     };

//     fetchData();
//   }, []);

//   console.log(data);

//   return { contacts: data };
// };

import { useEffect, useState } from "react";
import api from "../Api/api";

export const useContact = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch contacts function
  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/contacts");
      setContacts(response.data.data || []);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchContacts();
  }, []);

  return { contacts, fetchContacts, loading };
};
