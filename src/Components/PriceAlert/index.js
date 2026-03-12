import { useState, useEffect } from 'react';
import { useAuth } from '../../context/RealSupabaseContext';
import PriceAlertService from '../../services/priceAlertService';
import toast from 'react-hot-toast';

const PriceAlertButton = ({ productId, variantId, currentPrice }) => {
    const { user } = useAuth();
    const [hasAlert, setHasAlert] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user && variantId) {
            checkExistingAlert();
        }
    }, [user, variantId]);

    const checkExistingAlert = async () => {
        try {
            const exists = await PriceAlertService.hasAlert(user.id, variantId);
            setHasAlert(!!exists);
        } catch (error) {
            console.error('Error checking alert:', error);
        }
    };

    const handleToggleAlert = async () => {
        if (!user) {
            toast.error('Please login to set price alerts');
            return;
        }

        setLoading(true);
        try {
            if (hasAlert) {
                toast.success('Price alert already set!');
            } else {
                await PriceAlertService.createPriceAlert(
                    user.id,
                    productId,
                    variantId,
                    currentPrice * 0.9, // Alert when 10% drop
                    currentPrice
                );
                setHasAlert(true);
                toast.success('Price alert set! We\'ll notify you when price drops');
            }
        } catch (error) {
            toast.error('Failed to set price alert');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            className={`btn ${hasAlert ? 'btn-success' : 'btn-outline-warning'} btn-sm`}
            onClick={handleToggleAlert}
            disabled={loading}
        >
            <i className={`bi ${hasAlert ? 'bi-bell-fill' : 'bi-bell'} me-2`}></i>
            {hasAlert ? 'Alert Set' : 'Notify Me'}
        </button>
    );
};

export default PriceAlertButton;
