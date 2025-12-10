// import React from "react";

// const ViewContactModal = ({ isOpen, onClose, contact }) => {
//   if (!isOpen || !contact) return null;

//   return (
//     <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      
//       <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[85vh] overflow-y-auto p-6 relative">

//         {/* Title */}
//         <h2 className="text-xl font-bold mb-4 text-gray-800">Contact Details</h2>

//         {/* Details */}
//         <div className="space-y-4 text-gray-700">

//           <p>
//             <span className="font-semibold">Name:</span> {contact.fullName || "Not provided"}
//           </p>

//           <p>
//             <span className="font-semibold">Email:</span> {contact.email}
//           </p>

//           <p>
//             <span className="font-semibold">Phone:</span> {contact.mobile || "Not provided"}
//           </p>

//           <p>
//             <span className="font-semibold">Subject:</span> {contact.subject}
//           </p>

//           <p>
//             <span className="font-semibold">Organization:</span> {contact.organization || "Not provided"}
//           </p>

//           <p>
//             <span className="font-semibold">Service:</span> {contact.service || "Not provided"}
//           </p>

//           <p className="whitespace-pre-line">
//             <span className="font-semibold">Message:</span> {contact.message}
//           </p>

//         </div>

//         {/* Close Button */}
//         <button
//           onClick={onClose}
//           className="w-full mt-6 bg-[#3BC0C3] text-white py-2 rounded-lg hover:bg-[#2FA2A5] transition"
//         >
//           Close
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ViewContactModal;
import React from "react";

const ViewContactModal = ({ isOpen, onClose, contact }) => {
  if (!isOpen || !contact) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">

      <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[85vh] overflow-y-auto p-6 relative animate-fadeIn">

        <h2 className="text-xl font-bold mb-4 text-gray-800">Contact Details</h2>

        <div className="space-y-4 text-gray-700">

          <p>
            <span className="font-semibold">Name:</span> {contact.fullName || "Not provided"}
          </p>

          <p>
            <span className="font-semibold">Email:</span> {contact.email}
          </p>

          <p>
            <span className="font-semibold">Phone:</span> {contact.mobile || "Not provided"}
          </p>

          <p>
            <span className="font-semibold">Subject:</span> {contact.subject}
          </p>

          <p>
            <span className="font-semibold">Organization:</span> {contact.organization || "Not provided"}
          </p>

          <p>
            <span className="font-semibold">Service:</span> {contact.service || "Not provided"}
          </p>

          <p className="whitespace-pre-line">
            <span className="font-semibold">Message:</span> {contact.message}
          </p>

        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 bg-[#3BC0C3] text-white py-2 rounded-lg hover:bg-[#2FA2A5] transition"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ViewContactModal;
