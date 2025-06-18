import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { FaTimes } from "react-icons/fa";

function ViewProductModal({ isOpen, onClose, product }) {
  if (!product) return null;

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-full p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-lg bg-white rounded-lg shadow-lg p-6 relative">
                {/* Close Button */}
                <button
                  className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                  onClick={onClose}
                >
                  <FaTimes size={18} />
                </button>

                {/* Modal Header */}
                <Dialog.Title
                  as="h2"
                  className="text-xl font-bold text-gray-800 mb-4"
                >
                  Product Details
                </Dialog.Title>

                {/* Product Information */}
                <div className="space-y-3">
                  <p className="text-gray-700">
                    <strong>ID:</strong> {product.id}
                  </p>
                  <p className="text-gray-700">
                    <strong>Name:</strong> {product.name}
                  </p>
                  <p className="text-gray-700">
                    <strong>Price:</strong> ₹{product.price}
                  </p>
                  <p className="text-gray-700">
                    <strong>Discount Price:</strong> ₹{product.discountPrice}
                  </p>
                  <p className="text-gray-700">
                    <strong>Description:</strong> {product.description || "N/A"}
                  </p>
                  <p className="text-gray-700">
                    <strong>Category:</strong> {product.category?.name || "N/A"}
                  </p>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export default ViewProductModal;
