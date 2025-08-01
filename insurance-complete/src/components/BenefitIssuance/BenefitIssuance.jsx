import React, { useState } from 'react';
import { Mail, Download, FileSpreadsheet, FileText, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const BenefitIssuance = () => {
    // Individual loading states for each button
    const [loading, setLoading] = useState({ 
        emailPdf: false, 
        emailExcel: false, 
        downloadPdf: false, 
        downloadExcel: false 
    });
    const [notifications, setNotifications] = useState([]);
    const [alertModal, setAlertModal] = useState({ show: false, message: '', type: 'success' });

    const API_BASE_URL = 'http://localhost:5057';

    const addNotification = (message, type = 'info') => {
        const id = Date.now();
        const notification = { id, message, type };
        setNotifications(prev => [...prev, notification]);

        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 5000);
    };

    const showCompletionAlert = (message, type = 'success') => {
        setAlertModal({ show: true, message, type });
    };

    const closeAlertModal = () => {
        setAlertModal({ show: false, message: '', type: 'success' });
    };

    const handleEmailReport = async (format) => {
        const loadingKey = format === 'pdf' ? 'emailPdf' : 'emailExcel';
        setLoading(prev => ({ ...prev, [loadingKey]: true }));

        try {
            const endpoint = format === 'pdf' ? '/api/benefits/email/pdf' : '/api/benefits/email/excel';
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'GET',
                mode: 'cors',
                credentials: 'include',
                headers: {
                    'Accept': 'text/plain, application/json',
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }

            const result = await response.text();
            const successMessage = result || `${format.toUpperCase()} report emailed successfully to admin@his.com`;
            addNotification(successMessage, 'success');
            showCompletionAlert(`Email Process Completed!\n\n${successMessage}`, 'success');
        } catch (error) {
            console.error('Email error:', error);
            const errorMessage = `Failed to email ${format.toUpperCase()} report: ${error.message}`;
            addNotification(errorMessage, 'error');
            showCompletionAlert(`Email Process Failed!\n\n${errorMessage}`, 'error');
        } finally {
            setLoading(prev => ({ ...prev, [loadingKey]: false }));
        }
    };

    const handleDownloadReport = async (format) => {
        const loadingKey = format === 'pdf' ? 'downloadPdf' : 'downloadExcel';
        setLoading(prev => ({ ...prev, [loadingKey]: true }));

        try {
            const endpoint = format === 'pdf' ? '/api/benefits/download/pdf' : '/api/benefits/download/excel';
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'GET',
                mode: 'cors',
                credentials: 'include',
                headers: {
                    'Accept': format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const contentType = response.headers.get('content-type');
            if (!contentType || (!contentType.includes('pdf') && !contentType.includes('spreadsheet') && !contentType.includes('excel'))) {
                const errorText = await response.text();
                throw new Error(`Invalid response type: ${contentType}. Response: ${errorText}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            
            // Get filename from response headers if available
            const contentDisposition = response.headers.get('content-disposition');
            let filename = `benefit-issuance-report.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }
            
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            const successMessage = `${format.toUpperCase()} report downloaded successfully`;
            addNotification(successMessage, 'success');
            showCompletionAlert(`Download Process Completed!\n\n${successMessage}\nFile: ${filename}`, 'success');
        } catch (error) {
            console.error('Download error:', error);
            const errorMessage = `Failed to download ${format.toUpperCase()} report: ${error.message}`;
            addNotification(errorMessage, 'error');
            showCompletionAlert(`Download Process Failed!\n\n${errorMessage}`, 'error');
        } finally {
            setLoading(prev => ({ ...prev, [loadingKey]: false }));
        }
    };

    const NotificationIcon = ({ type }) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'error':
                return <AlertCircle className="w-5 h-5 text-red-500" />;
            default:
                return <AlertCircle className="w-5 h-5 text-blue-500" />;
        }
    };

    return (
        <div className="h-full w-full p-6 bg-gray-50 overflow-auto">
            <div className="h-full max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 bg-white rounded-lg p-6 shadow-sm">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Benefit Issuance Reports</h1>
                    <p className="text-gray-600">Generate and share benefit issuance reports in PDF or Excel format</p>
                </div>

                {/* Notifications */}
                <div className="fixed top-4 right-4 z-50 space-y-2">
                    {notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transition-all duration-300 ${notification.type === 'success'
                                    ? 'bg-green-50 border border-green-200'
                                    : notification.type === 'error'
                                        ? 'bg-red-50 border border-red-200'
                                        : 'bg-blue-50 border border-blue-200'
                                }`}
                        >
                            <NotificationIcon type={notification.type} />
                            <span className="text-sm font-medium text-gray-800">{notification.message}</span>
                        </div>
                    ))}
                </div>

                {/* Custom Alert Modal */}
                {alertModal.show && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4 shadow-xl">
                            <div className="flex items-center gap-4 mb-6">
                                {alertModal.type === 'success' ? (
                                    <div className="p-3 bg-green-100 rounded-full">
                                        <CheckCircle className="w-8 h-8 text-green-500" />
                                    </div>
                                ) : (
                                    <div className="p-3 bg-red-100 rounded-full">
                                        <AlertCircle className="w-8 h-8 text-red-500" />
                                    </div>
                                )}
                                <h3 className="text-xl font-semibold text-gray-900">
                                    {alertModal.type === 'success' ? 'Process Completed' : 'Process Failed'}
                                </h3>
                            </div>
                            
                            <div className="mb-6">
                                <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                                    {alertModal.message}
                                </p>
                            </div>
                            
                            <div className="flex justify-end">
                                <button
                                    onClick={closeAlertModal}
                                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                                        alertModal.type === 'success'
                                            ? 'bg-green-500 hover:bg-green-600 text-white'
                                            : 'bg-red-500 hover:bg-red-600 text-white'
                                    }`}
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Content */}
                <div className="flex-1 min-h-0">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 h-full">
                        {/* Email Reports Section */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-8 border border-blue-100 shadow-sm">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-4 bg-blue-500 rounded-lg shadow-lg">
                                    <Mail className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900">Email Reports</h2>
                                    <p className="text-gray-600">Send reports directly to admin@his.com</p>
                                </div>
                            </div>

                            <div className="space-y-6 flex flex-col justify-center min-h-[300px]">
                                {/* Email PDF Button */}
                                <button
                                    onClick={() => handleEmailReport('pdf')}
                                    disabled={loading.emailPdf}
                                    className="w-full mb-5 flex items-center justify-center gap-4 px-8 py-6 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    {loading.emailPdf ? (
                                        <>
                                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                                            <span className="text-lg font-medium text-gray-600">Sending PDF...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="w-6 h-6 text-red-500 group-hover:scale-110 transition-transform" />
                                            <span className="text-lg font-medium text-gray-900">Email PDF Report</span>
                                            <Send className="w-5 h-5 text-gray-500 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>

                                {/* Email Excel Button */}
                                <button
                                    onClick={() => handleEmailReport('excel')}
                                    disabled={loading.emailExcel}
                                    className="w-full flex items-center justify-center gap-4 px-8 py-6 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    {loading.emailExcel ? (
                                        <>
                                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                                            <span className="text-lg font-medium text-gray-600">Sending Excel...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FileSpreadsheet className="w-6 h-6 text-green-500 group-hover:scale-110 transition-transform" />
                                            <span className="text-lg font-medium text-gray-900">Email Excel Report</span>
                                            <Send className="w-5 h-5 text-gray-500 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Download Reports Section */}
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-8 border border-green-100 shadow-sm">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-4 bg-green-500 rounded-lg shadow-lg">
                                    <Download className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900">Download Reports</h2>
                                    <p className="text-gray-600">Download reports directly to your device</p>
                                </div>
                            </div>

                            <div className="space-y-6 flex flex-col justify-center min-h-[300px]">
                                {/* Download PDF Button */}
                                <button
                                    onClick={() => handleDownloadReport('pdf')}
                                    disabled={loading.downloadPdf}
                                    className="w-full mb-5 flex items-center justify-center gap-4 px-8 py-6 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    {loading.downloadPdf ? (
                                        <>
                                            <Loader2 className="w-6 h-6 animate-spin text-green-500" />
                                            <span className="text-lg font-medium text-gray-600">Downloading PDF...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="w-6 h-6 text-red-500 group-hover:scale-110 transition-transform" />
                                            <span className="text-lg font-medium text-gray-900">Download PDF Report</span>
                                            <Download className="w-5 h-5 text-gray-500 group-hover:translate-y-1 transition-transform" />
                                        </>
                                    )}
                                </button>

                                {/* Download Excel Button */}
                                <button
                                    onClick={() => handleDownloadReport('excel')}
                                    disabled={loading.downloadExcel}
                                    className="w-full flex items-center justify-center gap-4 px-8 py-6 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    {loading.downloadExcel ? (
                                        <>
                                            <Loader2 className="w-6 h-6 animate-spin text-green-500" />
                                            <span className="text-lg font-medium text-gray-600">Downloading Excel...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FileSpreadsheet className="w-6 h-6 text-green-500 group-hover:scale-110 transition-transform" />
                                            <span className="text-lg font-medium text-gray-900">Download Excel Report</span>
                                            <Download className="w-5 h-5 text-gray-500 group-hover:translate-y-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Section */}
                <div className="mt-8 p-6 bg-white rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Report Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div className="flex items-start gap-2">
                            <FileText className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <span>PDF reports are ideal for viewing and printing</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <FileSpreadsheet className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Excel reports allow for data analysis and manipulation</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <Mail className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                            <span>Email reports are sent to admin@his.com automatically</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <Download className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Download reports are saved directly to your device</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BenefitIssuance;