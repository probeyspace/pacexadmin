import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../Api/api';
import EditCommonProductsDetails from '../components/Products/EditCommonProductsDetails';
import EditColorManager from '../components/Products/EditColorManager';

const EditProductPage = () => {
  const { productId } = useParams();
  const [categories, setCategories] = useState([]);
  const [productData, setProductData] = useState({
    name: '',
    price: 0,
    discountPrice: 0,
    brandName: '',
    productType: '',
    department: '',
    categoryId: '',
    frameType: '',
    frameMaterial: '',
    description: '',
    prescriptionRequired: 'false',
    colors: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productResponse, categoriesResponse] = await Promise.all([
          api.get(`/products/${productId}`),
          api.get('/categories')
        ]);

        const product = productResponse.data.data;

        // Transform API data for form
        const transformedColors = product.colors.map((color, index) => ({
          ...color,
          images: color.images.map(img => ({ url: img.url })),
          sizes: color.sizes.map(size => ({
            ...size,
            stock: String(size.stock)
          }))
        }));

        setProductData({
          ...product,
          prescriptionRequired: product.prescriptionRequired.toString(),
          colors: transformedColors
        });

        setCategories(categoriesResponse.data.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [productId]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();

      // Append basic product info
      const basicFields = [
        'name', 'price', 'discountPrice', 'brandName', 
        'productType', 'department', 'categoryId', 
        'frameType', 'frameMaterial', 'description', 
        'prescriptionRequired'
      ];

      basicFields.forEach(field => {
        formData.append(field, productData[field]);
      });

      // Append color data
      productData.colors.forEach((color, colorIndex) => {
        formData.append(`colors[${colorIndex}][name]`, color.name);
        formData.append(`colors[${colorIndex}][hex]`, color.hex);

        // Append sizes
        color.sizes.forEach((size, sizeIndex) => {
          formData.append(`colors[${colorIndex}][sizes][${sizeIndex}][size]`, size.size);
          formData.append(`colors[${colorIndex}][sizes][${sizeIndex}][stock]`, size.stock);
          formData.append(`colors[${colorIndex}][sizes][${sizeIndex}][sku]`, size.sku);
        });

        // Append images
        color.images.forEach((img, imgIndex) => {
          if (img.file) {
            // Append new images with the correct field name for Multer
            formData.append(`colorImages-${colorIndex}`, img.file);
          } else if (img.url) {
            // Append existing image URLs
            formData.append(`colors[${colorIndex}][existingImages][${imgIndex}]`, img.url);
          }
        });
      });

      await api.put(`/products/${productId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Product updated successfully!');
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Error updating product');
    }
  };

  const handleChange = (e) => {
    setProductData({
      ...productData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Edit Product</h1>
      <form onSubmit={handleUpdate}>
        <EditCommonProductsDetails 
          productData={productData}
          handleChange={handleChange}
          categories={categories}
        />
        
        <EditColorManager
          productData={productData}
          setProductData={setProductData}
        />

        <button
          type="submit"
          className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors w-full"
        >
          Update Product
        </button>
      </form>
    </div>
  );
};

export default EditProductPage;