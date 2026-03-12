import { useState, useEffect } from 'react';
import { useAuth } from '../../context/RealSupabaseContext';
import RecommendationService from '../../services/recommendationService';
import { Link } from 'react-router-dom';

const Recommendations = () => {
    const { user } = useAuth();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            loadRecommendations();
        }
    }, [user]);

    const loadRecommendations = async () => {
        try {
            await RecommendationService.generateRecommendations(user.id);
            const data = await RecommendationService.getUserRecommendations(user.id);
            setRecommendations(data);
        } catch (error) {
            console.error('Error loading recommendations:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!user || loading) return null;
    if (recommendations.length === 0) return null;

    return (
        <div className="container my-5">
            <h3 className="mb-4">
                <i className="bi bi-stars me-2"></i>
                Recommended For You
            </h3>
            <div className="row g-4">
                {recommendations.slice(0, 4).map((rec) => (
                    <div key={rec.id} className="col-md-3">
                        <Link to={`/product/${rec.products.id}`} className="text-decoration-none">
                            <div className="card h-100 shadow-sm hover-lift">
                                <img 
                                    src={rec.products.images?.[0]} 
                                    className="card-img-top" 
                                    alt={rec.products.name}
                                    style={{height: '200px', objectFit: 'cover'}}
                                />
                                <div className="card-body">
                                    <h6 className="card-title text-dark">{rec.products.name}</h6>
                                    <p className="text-muted small mb-2">{rec.reason.replace(/_/g, ' ')}</p>
                                    <p className="text-primary fw-bold mb-0">
                                        ₹{rec.products.base_price?.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Recommendations;
