import { useState, useEffect } from 'react';
import AnalyticsService from '../../services/analyticsService';
import CartRecoveryService from '../../services/cartRecoveryService';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [inventoryHeatmap, setInventoryHeatmap] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [recoveryStats, setRecoveryStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const [statsData, heatmapData, topData, recoveryData] = await Promise.all([
                AnalyticsService.getDashboardStats(),
                AnalyticsService.getInventoryHeatmap(),
                AnalyticsService.getTopSellingProducts(5),
                CartRecoveryService.getRecoveryStats()
            ]);

            setStats(statsData);
            setInventoryHeatmap(heatmapData);
            setTopProducts(topData);
            setRecoveryStats(recoveryData);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStockColor = (level) => {
        const colors = {
            'out-of-stock': 'danger',
            'critical': 'danger',
            'low': 'warning',
            'medium': 'info',
            'high': 'success'
        };
        return colors[level] || 'secondary';
    };

    if (loading) {
        return <div className="text-center p-5"><div className="spinner-border"></div></div>;
    }

    return (
        <div className="container-fluid my-4">
            <h2 className="mb-4">Admin Dashboard</h2>

            {/* Stats Cards */}
            <div className="row g-3 mb-4">
                <div className="col-md-3">
                    <div className="card text-white bg-primary">
                        <div className="card-body">
                            <h6>Total Revenue</h6>
                            <h3>₹{stats?.totalRevenue}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-success">
                        <div className="card-body">
                            <h6>Total Orders</h6>
                            <h3>{stats?.totalOrders}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-warning">
                        <div className="card-body">
                            <h6>Low Stock Items</h6>
                            <h3>{stats?.lowStockItems}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-info">
                        <div className="card-body">
                            <h6>Total Customers</h6>
                            <h3>{stats?.totalCustomers}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Cart Recovery Stats */}
            <div className="row mb-4">
                <div className="col-md-12">
                    <div className="card">
                        <div className="card-body">
                            <h5>Cart Recovery Analytics</h5>
                            <div className="row mt-3">
                                <div className="col-md-3">
                                    <p className="mb-1 text-muted">Total Abandoned</p>
                                    <h4>{recoveryStats?.totalCarts}</h4>
                                </div>
                                <div className="col-md-3">
                                    <p className="mb-1 text-muted">Recovered</p>
                                    <h4 className="text-success">{recoveryStats?.recoveredCarts}</h4>
                                </div>
                                <div className="col-md-3">
                                    <p className="mb-1 text-muted">Recovery Rate</p>
                                    <h4>{recoveryStats?.recoveryRate}%</h4>
                                </div>
                                <div className="col-md-3">
                                    <p className="mb-1 text-muted">Recovered Value</p>
                                    <h4>₹{recoveryStats?.recoveredValue?.toFixed(2)}</h4>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Inventory Heatmap */}
            <div className="row mb-4">
                <div className="col-md-12">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="mb-3">Inventory Heatmap</h5>
                            <div className="table-responsive">
                                <table className="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>Variant</th>
                                            <th>Available</th>
                                            <th>Reserved</th>
                                            <th>Sold</th>
                                            <th>Status</th>
                                            <th>Velocity</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {inventoryHeatmap.slice(0, 10).map((item) => (
                                            <tr key={item.id}>
                                                <td>{item.product_variants?.products?.name}</td>
                                                <td>{item.product_variants?.variant_name}</td>
                                                <td>{item.available_stock}</td>
                                                <td>{item.reserved_stock}</td>
                                                <td>{item.sold_stock}</td>
                                                <td>
                                                    <span className={`badge bg-${getStockColor(item.stockLevel)}`}>
                                                        {item.stockLevel}
                                                    </span>
                                                </td>
                                                <td>{item.salesVelocity}/day</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Selling Products */}
            <div className="row">
                <div className="col-md-12">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="mb-3">Top Selling Products</h5>
                            <div className="table-responsive">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>Units Sold</th>
                                            <th>Revenue</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {topProducts.map((product, idx) => (
                                            <tr key={idx}>
                                                <td>{product.name}</td>
                                                <td>{product.totalQuantity}</td>
                                                <td>₹{product.totalRevenue.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
