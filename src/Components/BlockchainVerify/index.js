import { useState } from 'react';
import BlockchainService from '../../services/blockchainService';
import toast from 'react-hot-toast';

const BlockchainVerify = () => {
    const [orderHash, setOrderHash] = useState('');
    const [verificationResult, setVerificationResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!orderHash.trim()) {
            toast.error('Please enter order hash');
            return;
        }

        setLoading(true);
        try {
            const result = await BlockchainService.verifyOrder(orderHash);
            const blockchainData = await BlockchainService.simulateBlockchainVerification(orderHash);
            
            setVerificationResult({
                ...result,
                blockchain: blockchainData
            });
            toast.success('Order verified successfully!');
        } catch (error) {
            toast.error('Order not found or invalid hash');
            setVerificationResult(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container my-5">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <div className="card shadow">
                        <div className="card-body p-5">
                            <h2 className="text-center mb-4">
                                <i className="bi bi-shield-check text-success me-2"></i>
                                Blockchain Order Verification
                            </h2>
                            <p className="text-center text-muted mb-4">
                                Verify the authenticity of your order using blockchain technology
                            </p>

                            <form onSubmit={handleVerify}>
                                <div className="mb-3">
                                    <label className="form-label">Order Hash</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="0x..."
                                        value={orderHash}
                                        onChange={(e) => setOrderHash(e.target.value)}
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    className="btn btn-primary w-100"
                                    disabled={loading}
                                >
                                    {loading ? 'Verifying...' : 'Verify Order'}
                                </button>
                            </form>

                            {verificationResult && (
                                <div className="mt-4">
                                    <div className="alert alert-success">
                                        <h5><i className="bi bi-check-circle me-2"></i>Order Verified</h5>
                                    </div>

                                    <div className="card mb-3">
                                        <div className="card-body">
                                            <h6>Order Details</h6>
                                            <p className="mb-1"><strong>Order Number:</strong> {verificationResult.orders.order_number}</p>
                                            <p className="mb-1"><strong>Amount:</strong> ₹{verificationResult.orders.total_amount}</p>
                                            <p className="mb-1"><strong>Status:</strong> {verificationResult.orders.status}</p>
                                            <p className="mb-0"><strong>Date:</strong> {new Date(verificationResult.orders.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    <div className="card">
                                        <div className="card-body">
                                            <h6>Blockchain Information</h6>
                                            <p className="mb-1"><strong>Network:</strong> {verificationResult.blockchain.network}</p>
                                            <p className="mb-1"><strong>Confirmations:</strong> {verificationResult.blockchain.confirmations}</p>
                                            <p className="mb-1"><strong>Gas Used:</strong> {verificationResult.blockchain.gasUsed}</p>
                                            <p className="mb-1"><strong>Hash:</strong> <code>{verificationResult.blockchain_hash}</code></p>
                                            <a 
                                                href={verificationResult.transaction_url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-outline-primary mt-2"
                                            >
                                                View on Explorer
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlockchainVerify;
