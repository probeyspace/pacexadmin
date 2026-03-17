import React, { useEffect, useState, useCallback } from "react";
import {
    RiDeleteBin3Line,
    RiSearchLine,
    RiDownloadLine,
    RiEyeLine,
    RiRefreshLine,
    RiBarChartLine,
    RiUserLine,
    RiMailLine,
    RiPhoneLine,
    RiBuilding2Line,
    RiMapPinLine,
    RiCalendarLine,
    RiCloseLine,
} from "react-icons/ri";
import api from "../../Api/api";
import { toast } from "react-hot-toast";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
);

// Question and options mapping
const ASSESSMENT_QUESTIONS = {
    pePeriodsPerWeek: {
        label: "How many PE periods does each section have in a week?",
        options: [
            "1 period per week",
            "2 periods per week",
            "3 periods per week",
            "4 periods per week",
            "5 or more periods per week"
        ],
        category: "Time for Sports"
    },
    studentsInSportsOutside: {
        label: "% of students (Grade 3+) in sports outside school hours",
        options: [
            "Less than 5%",
            "5% to 10%",
            "10% to 15%",
            "15% to 25%",
            "25% or more"
        ],
        category: "Child"
    },
    simultaneousPEClasses: {
        label: "How many PE classes can happen at the same time?",
        options: ["1", "2", "3", "4", "5 or more"],
        category: "Space for Sports"
    },
    simultaneousSports: {
        label: "How many different sports can be played at the same time?",
        options: ["1", "2", "3", "4", "5 or more"],
        category: "Space for Sports"
    },
    studentSatisfaction: {
        label: "Student satisfaction with School Sports & PE program (1-5)",
        options: [
            "Not at all satisfied",
            "Slightly satisfied",
            "Moderately satisfied",
            "Very satisfied",
            "Extremely satisfied"
        ],
        category: "Child"
    },
    interSchoolParticipation: {
        label: "% of students in inter-school sports competitions",
        options: [
            "Less than 5%",
            "5% to 10%",
            "10% to 15%",
            "15% to 25%",
            "25% or more"
        ],
        category: "Child"
    },
    studentsPerTeacher: {
        label: "How many students does one PE teacher handle?",
        options: [
            "More than 1000 students per PE teacher",
            "Between 1000 and 500 students per PE teacher",
            "Between 500 and 100 students per PE teacher",
            "Between 100 and 50 students per PE teacher",
            "Less than 50 students per PE teacher"
        ],
        category: "Facilitator"
    },
    studentsPerClass: {
        label: "Students per PE teacher during a typical PE class",
        options: [
            "More than 45 students",
            "41 to 45 students",
            "36 to 40 students",
            "31 to 35 students",
            "30 or fewer students"
        ],
        category: "Facilitator"
    },
    reportingFrequency: {
        label: "Frequency of class plan and actuals reporting for PE teachers",
        options: [
            "No structured reporting system",
            "Quarterly reporting",
            "Monthly reporting",
            "Weekly reporting",
            "Daily reporting"
        ],
        category: "Facilitator"
    },
    curriculumAgeGroups: {
        label: "Age groups with structured sports curriculum",
        options: [
            "None",
            "1 age group",
            "2 age groups",
            "3 age groups",
            "All age groups"
        ],
        category: "Content"
    },
    assessmentTypes: {
        label: "Types of assessments conducted",
        options: [
            "No assessments",
            "Only general observation",
            "Fitness or skill assessments",
            "Fitness and skill assessments",
            "Fitness, skill, and knowledge assessments"
        ],
        category: "Content"
    },
    studentPropRatio: {
        label: "Student-to-prop ratio in a PE class",
        options: [
            "1 prop for more than 16 students",
            "1 prop for every 16 students",
            "1 prop for every 8 students",
            "1 prop for every 4 students",
            "1 prop for every 2 students or less"
        ],
        category: "Content"
    }
};

function AssessmentList() {
    const [assessments, setAssessments] = useState([]);
    const [filteredAssessments, setFilteredAssessments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedAssessment, setSelectedAssessment] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isChartModalOpen, setIsChartModalOpen] = useState(false);
    const [selectedScore, setSelectedScore] = useState(null);
    const itemsPerPage = 10;

    const fetchAssessments = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await api.get("/assessments");

            let assessmentsData = [];

            if (Array.isArray(res.data)) {
                assessmentsData = res.data;
            } else if (res.data?.data && Array.isArray(res.data.data)) {
                assessmentsData = res.data.data;
            } else if (res.data?.assessments && Array.isArray(res.data.assessments)) {
                assessmentsData = res.data.assessments;
            }

            setAssessments(assessmentsData);
            setFilteredAssessments(assessmentsData);
            setCurrentPage(1);
        } catch (error) {
            console.error("Error fetching assessments:", error);
            toast.error("Failed to fetch assessments");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAssessments();
    }, [fetchAssessments]);

    // Search and filter
    useEffect(() => {
        const filtered = assessments.filter(assessment => {
            const searchLower = searchTerm.toLowerCase();
            return (
                assessment.fullName?.toLowerCase().includes(searchLower) ||
                assessment.email?.toLowerCase().includes(searchLower) ||
                assessment.schoolName?.toLowerCase().includes(searchLower) ||
                assessment.city?.toLowerCase().includes(searchLower)
            );
        });
        setFilteredAssessments(filtered);
        setCurrentPage(1);
    }, [searchTerm, assessments]);

    // Pagination
    const paginatedAssessments = filteredAssessments.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );
    const totalPages = Math.ceil(filteredAssessments.length / itemsPerPage);

    // Delete assessment
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this assessment?")) return;

        setIsDeleting(id);
        try {
            await api.delete(`/assessments/${id}`);
            toast.success("Assessment deleted successfully");
            fetchAssessments();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete assessment");
        } finally {
            setIsDeleting(null);
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    // Get score color
    const getScoreColor = (score) => {
        if (score >= 75) return "text-green-600 bg-green-50";
        if (score >= 50) return "text-yellow-600 bg-yellow-50";
        return "text-red-600 bg-red-50";
    };

    // Custom Button Component
    const Button = ({
        children,
        onClick,
        icon,
        variant = "primary",
        disabled = false,
        className = "",
        size = "md",
        ...props
    }) => {
        const baseClasses = "inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";

        const sizeClasses = {
            sm: "px-3 py-1.5 text-sm",
            md: "px-4 py-2.5 text-sm",
            lg: "px-6 py-3 text-base"
        };

        const variantClasses = {
            primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
            outline: "border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-500",
            ghost: "text-gray-700 hover:bg-gray-100 focus:ring-gray-500",
            danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
        };

        return (
            <button
                onClick={onClick}
                disabled={disabled}
                className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
                {...props}
            >
                {icon && <span className="mr-2">{icon}</span>}
                {children}
            </button>
        );
    };

    // Pagination Component
    const Pagination = ({ currentPage, totalPages, onPageChange }) => {
        const pages = [];
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, currentPage + 2);

        if (currentPage <= 3) {
            endPage = Math.min(5, totalPages);
        }
        if (currentPage >= totalPages - 2) {
            startPage = Math.max(1, totalPages - 4);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return (
            <div className="flex items-center gap-1">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    &laquo;
                </button>

                {startPage > 1 && (
                    <>
                        <button
                            onClick={() => onPageChange(1)}
                            className="px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100"
                        >
                            1
                        </button>
                        {startPage > 2 && <span className="px-2 text-gray-400">...</span>}
                    </>
                )}

                {pages.map(page => (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={`px-3 py-2 rounded-lg transition-colors ${page === currentPage
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        {page}
                    </button>
                ))}

                {endPage < totalPages && (
                    <>
                        {endPage < totalPages - 1 && <span className="px-2 text-gray-400">...</span>}
                        <button
                            onClick={() => onPageChange(totalPages)}
                            className="px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100"
                        >
                            {totalPages}
                        </button>
                    </>
                )}

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    &raquo;
                </button>
            </div>
        );
    };

    // View Modal Component
    const ViewModal = ({ assessment, isOpen, onClose }) => {
        if (!isOpen || !assessment) return null;

        // Get selected option for each question
        const getSelectedOption = (fieldName) => {
            const value = assessment[fieldName];
            if (value === -1 || value === undefined || value === null) return "Not Answered";
            const question = ASSESSMENT_QUESTIONS[fieldName];
            if (question && question.options[value]) {
                return question.options[value];
            }
            return "N/A";
        };

        // Group questions by category
        const groupedQuestions = {};
        Object.entries(ASSESSMENT_QUESTIONS).forEach(([key, q]) => {
            if (!groupedQuestions[q.category]) {
                groupedQuestions[q.category] = [];
            }
            groupedQuestions[q.category].push({ key, ...q });
        });

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto">
                    {/* Header */}
                    <div className="sticky top-0 bg-gradient-to-r from-purple-900 to-purple-600 text-white p-6 flex justify-between items-center">
                        <h2 className="text-2xl font-bold">Assessment Details</h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-purple-500 rounded-lg transition"
                        >
                            <RiCloseLine size={24} />
                        </button>
                    </div>
                    {/* Content */}
                    <div className="p-6 space-y-8">
                        {/* Personal Details */}
                        <div className="border-l-4 border-blue-600 pl-6">
                            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <RiUserLine className="text-blue-600" size={24} />
                                Personal Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <p className="text-xs uppercase text-gray-600 font-semibold">Full Name</p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">{assessment.fullName}</p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <p className="text-xs uppercase text-gray-600 font-semibold">Designation</p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">{assessment.designation || "N/A"}</p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <p className="text-xs uppercase text-gray-600 font-semibold flex items-center gap-2">
                                        <RiBuilding2Line className="text-blue-600" /> School Name
                                    </p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">{assessment.schoolName}</p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <p className="text-xs uppercase text-gray-600 font-semibold flex items-center gap-2">
                                        <RiMapPinLine className="text-blue-600" /> City
                                    </p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">{assessment.city || "N/A"}</p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <p className="text-xs uppercase text-gray-600 font-semibold flex items-center gap-2">
                                        <RiMailLine className="text-blue-600" /> Email
                                    </p>
                                    <p className="text-base font-semibold text-gray-800 mt-1 break-all">{assessment.email}</p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <p className="text-xs uppercase text-gray-600 font-semibold flex items-center gap-2">
                                        <RiPhoneLine className="text-blue-600" /> Contact
                                    </p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">{assessment.contactNumber || "N/A"}</p>
                                </div>
                            </div>
                        </div>
                        {/* Assessment Questions & Answers */}
                        {Object.entries(groupedQuestions).map(([category, questions]) => (
                            <div key={category} className="border-l-4 border-purple-600 pl-6">
                                <h3 className="text-xl font-bold text-gray-800 mb-4">{category}</h3>
                                <div className="space-y-4">
                                    {questions.map((q, idx) => (
                                        <div key={idx} className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                            <p className="text-sm font-semibold text-purple-700 mb-2">
                                                Q{idx + 1}: {q.label}
                                            </p>
                                            <p className="text-base font-semibold text-gray-800 bg-white p-3 rounded border-l-4 border-purple-500">
                                                {getSelectedOption(q.key)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {/* Assessment Scores */}
                        <div className="border-l-4 border-green-600 pl-6">
                            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <RiBarChartLine className="text-green-600" size={24} />
                                Assessment Scores
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {[
                                    { label: "Time for Sports", value: assessment.timeForSportsScore },
                                    { label: "Space for Sports", value: assessment.spaceForSportsScore },
                                    { label: "Child", value: assessment.childScore },
                                    { label: "Facilitator", value: assessment.facilitatorScore },
                                    { label: "Content", value: assessment.contentScore },
                                    { label: "Overall", value: assessment.overallScore, highlight: true }
                                ].map((score, idx) => (
                                    <div
                                        key={idx}
                                        className={`p-4 rounded-lg text-center cursor-pointer transition hover:shadow-md ${score.highlight
                                            ? "bg-gradient-to-br from-blue-100 to-blue-50 border-2 border-blue-500"
                                            : getScoreColor(score.value) + " border-2 border-gray-300"
                                            }`}
                                        onClick={() => {
                                            setSelectedScore(score);
                                            setIsChartModalOpen(true);
                                        }}
                                    >
                                        <p className="text-xs text-gray-600 mb-1">{score.label}</p>
                                        <p className={`text-2xl font-bold ${score.highlight ? "text-blue-700" : ""}`}>
                                            {score.value.toFixed(2)}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">Click for chart</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Submission Info */}
                        <div className="border-l-4 border-yellow-600 pl-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                <RiCalendarLine className="text-yellow-600" size={24} />
                                Submission Details
                            </h3>
                            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Submitted On</p>
                                <p className="text-base font-semibold text-gray-800 mt-1">
                                    {formatDate(assessment.createdAt)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // Chart Modal Component
    const ChartModal = ({ score, assessment, isOpen, onClose }) => {
        if (!isOpen || !score) return null;

        let chartData, chartOptions;

        if (score.label === "Overall") {
            // Overall score - show all 5 categories
            chartData = {
                labels: [
                    "Time for\nSports",
                    "Space for\nSports",
                    "Child",
                    "Facilitator",
                    "Content"
                ],
                datasets: [
                    {
                        label: "Score",
                        data: [
                            assessment.timeForSportsScore,
                            assessment.spaceForSportsScore,
                            assessment.childScore,
                            assessment.facilitatorScore,
                            assessment.contentScore
                        ],
                        backgroundColor: "rgba(59, 130, 246, 0.85)",
                        borderRadius: 12,
                        barThickness: 50
                    }
                ]
            };
        } else {
            // Individual scores
            chartData = {
                labels: [score.label],
                datasets: [
                    {
                        label: "Score",
                        data: [score.value],
                        backgroundColor: "rgba(59, 130, 246, 0.85)",
                        borderRadius: 12,
                        barThickness: 50
                    }
                ]
            };
        }

        chartOptions = {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: true },
                tooltip: {
                    backgroundColor: "#ffffff",
                    titleColor: "#111827",
                    bodyColor: "#374151",
                    borderColor: "#e5e7eb",
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function (context) {
                            return `Score: ${context.parsed.y.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: { color: "#e5e7eb" },
                    ticks: { color: "#374151" }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: "#374151" }
                }
            }
        };

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
                    {/* Header */}
                    <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex justify-between items-center">
                        <h2 className="text-2xl font-bold">
                            {score.label === "Overall" ? `Overall Score: ${score.value.toFixed(2)}` : `${score.label} Score: ${score.value.toFixed(2)}`}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-blue-500 rounded-lg transition"
                        >
                            <RiCloseLine size={24} />
                        </button>
                    </div>

                    {/* Chart */}
                    <div className="p-6">
                        <div style={{ height: "400px" }} className="flex items-center justify-center">
                            <Bar data={chartData} options={chartOptions} />
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Sport Assessment Submissions</h1>
                    <p className="text-gray-600 mt-2">Manage and view all form submissions from users</p>
                </div>
                <Button
                    onClick={fetchAssessments}
                    icon={<RiRefreshLine />}
                    variant="outline"
                    size="md"
                >
                    Refresh
                </Button>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-lg shadow-md p-4">
                <div className="relative">
                    <RiSearchLine className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email, school, or city..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center h-96">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : filteredAssessments.length === 0 ? (
                    <div className="flex items-center justify-center h-96">
                        <p className="text-gray-500 text-lg">No assessments found</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto italic text-gray-500 text-sm">
                            <table className="w-full text-sm">
                                <thead className="bg-gradient-to-r from-gray-800 to-gray-700 text-white">
                                    <tr>
                                        <th className="px-6 py-4 text-left font-semibold">Full Name</th>
                                        <th className="px-6 py-4 text-left font-semibold">School</th>
                                        <th className="px-6 py-4 text-left font-semibold">Email</th>
                                        <th className="px-6 py-4 text-left font-semibold">City</th>
                                        <th className="px-6 py-4 text-center font-semibold">Overall Score</th>
                                        <th className="px-6 py-4 text-left font-semibold">Date</th>
                                        <th className="px-6 py-4 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedAssessments.map((assessment) => (
                                        <tr
                                            key={assessment.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition"
                                        >
                                            <td className="px-6 py-4 font-medium text-gray-800">
                                                {assessment.fullName}
                                            </td>
                                            <td className="px-6 py-4 text-gray-700">
                                                {assessment.schoolName}
                                            </td>
                                            <td className="px-6 py-4 text-gray-700 break-all">
                                                {assessment.email}
                                            </td>
                                            <td className="px-6 py-4 text-gray-700">
                                                {assessment.city || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-full font-semibold ${getScoreColor(assessment.overallScore)}`}>
                                                    {assessment.overallScore.toFixed(2)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 text-xs">
                                                {formatDate(assessment.createdAt)}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex gap-2 justify-center">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedAssessment(assessment);
                                                            setIsViewModalOpen(true);
                                                        }}
                                                        className="p-2 hover:bg-blue-100 rounded-lg transition text-blue-600"
                                                        title="View Details"
                                                    >
                                                        <RiEyeLine size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(assessment.id)}
                                                        disabled={isDeleting === assessment.id}
                                                        className="p-2 hover:bg-red-100 rounded-lg transition text-red-600 disabled:opacity-50"
                                                        title="Delete"
                                                    >
                                                        <RiDeleteBin3Line size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                                <p className="text-gray-600 text-sm">
                                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAssessments.length)} of {filteredAssessments.length} assessments
                                </p>
                                <Pagination
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={setCurrentPage}
                                />
                            </div>
                        )}
                    </>
                )}
            </div>
            {/* Modals */}
            <ViewModal
                assessment={selectedAssessment}
                isOpen={isViewModalOpen}
                onClose={() => {
                    setIsViewModalOpen(false);
                    setSelectedAssessment(null);
                }}
            />
            <ChartModal
                score={selectedScore}
                assessment={selectedAssessment}
                isOpen={isChartModalOpen}
                onClose={() => {
                    setIsChartModalOpen(false);
                    setSelectedScore(null);
                }}
            />
        </div>
    );
}
export default AssessmentList;