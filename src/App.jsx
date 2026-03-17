import { Route, Routes } from "react-router-dom";
import "./App.css";
import LoginPage from "./Pages/LoginPage";
import { useCurrentUser } from "./Hooks/useCurrentUser";
import Layout from "./Layout/Layout";
import AdminBlogList from "./components/Admin/AdminBlogList";
import UsersList from "./components/Users/UsersList";
import BlogEditor from "./components/Admin/BlogEditor";
import CategoryList from "./components/category/CategoryList";
import CreateCategory from "./components/category/CreateCategory";
import AddDroneForm from "./components/Products/AddDroneForm";
import ContactList from "./components/Contact/ContactList";
import ProductList from "./components/Products/ProductList";
import Dashboard from "./components/Dashboard/Dashboard";
import BannerForm from "./components/Banners/BannerForm";
import BannerList from "./components/Banners/BannerList";
import TestimonialList from "./components/Testimonials/TestimonialList";
import CreateTestimonial from "./components/Testimonials/CreateTestimonial";
import ProposalsList from "./components/Proposals/ProposalsList";
import CareerList from "./components/Career/CareerList";
import NewsletterStats from "./components/Newsletter/NewsletterList";
import NewsletterList from "./components/Newsletter/NewsletterList";
import FaqList from "./components/Faq/FaqList";
import BlogView from "./components/Admin/BlogView";
import AssessmentList from "./components/Assessment/AssessmentList";


function App() {
  useCurrentUser();
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/users/list" element={<UsersList />} />
          <Route path="/blog/list" element={<AdminBlogList />} />
          <Route path="/blog/create" element={<BlogEditor />} />
          <Route
            path="/blogs/edit/:id"
            element={<BlogEditor editMode={true} />}
          />
          <Route path="testimonials" element={<TestimonialList />} />
          <Route path="/testimonial/create" element={<CreateTestimonial />} />
          <Route path="/banner/create" element={<BannerForm />} />
          <Route path="/banners" element={<BannerList />} />
          <Route path="/category" element={<CategoryList />} />
          <Route path="/category/create" element={<CreateCategory />} />
          <Route path="/product/create" element={<AddDroneForm />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/contact-list" element={<ContactList />} />
          <Route path="/assessment-list" element={<AssessmentList />} />
          <Route path="/proposals-list" element={<ProposalsList />} />
          <Route path="/career-list" element={<CareerList />} />
          <Route path="/newsletter" element={<NewsletterList />} />
          <Route path="/faq/list" element={<FaqList />} />
          <Route path="blog/:id" element={<BlogView />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
