// dashboard.js - Logique du tableau de bord avec POO

import { AuthManager } from './auth.js';
import { DataManager } from './dataManager.js';

class Dashboard {
    constructor() {
        this.dataManager = new DataManager();
        this.charts = {};
        this.init();
    }

    async init() {
        // Vérifier l'authentification
        if (!AuthManager.isAuthenticated()) {
            window.location.href = '../index.html';
            return;
        }

        // Vérifier le rôle - seuls les admins peuvent accéder au dashboard
        if (!AuthManager.hasRole('admin')) {
            Swal.fire({
                icon: 'error',
                title: 'Accès refusé',
                text: 'Vous n\'avez pas les permissions nécessaires pour accéder à cette page.',
                confirmButtonText: 'OK'
            }).then(() => {
                window.location.href = 'products.html';
            });
            return;
        }

        await this.dataManager.loadAllData();
        this.loadKPIs();
        this.initCharts();
        this.attachEventListeners();
    }

    loadKPIs() {
        const products = this.dataManager.getProducts();
        const orders = this.dataManager.getOrders();
        const customers = this.dataManager.getCustomers();

        // Total Products
        document.getElementById('totalProducts').textContent = products.length;

        // Total Orders
        document.getElementById('totalOrders').textContent = orders.length;

        // Total Revenue - calculer avec tous les statuts sauf cancelled
        const validOrders = orders.filter(order => order.status !== 'cancelled');
        const totalRevenue = validOrders.reduce((sum, order) => {
            const amount = parseFloat(order.totalAmount) || 0;
            return sum + amount;
        }, 0);
        document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;

        // Active Customers
        document.getElementById('activeCustomers').textContent = customers.length;

        // Top Product
        const productSales = {};
        orders.forEach(order => {
            order.items.forEach(item => {
                productSales[item.productId] = (productSales[item.productId] || 0) + item.quantity;
            });
        });

        const topProductId = Object.keys(productSales).reduce((a, b) => 
            productSales[a] > productSales[b] ? a : b, null
        );

        if (topProductId) {
            const topProduct = products.find(p => p.id == topProductId);
            document.getElementById('topProduct').textContent = topProduct?.title?.substring(0, 20) || '-';
        }

        // Pending Orders
        const pendingOrders = orders.filter(o => o.status === 'pending').length;
        document.getElementById('pendingOrders').textContent = pendingOrders;

        // Animer les KPIs
        this.animateKPIs();
    }

    animateKPIs() {
        const kpiElements = ['totalProducts', 'totalOrders', 'activeCustomers', 'pendingOrders'];
        
        kpiElements.forEach(id => {
            const element = document.getElementById(id);
            const finalValue = parseInt(element.textContent);
            let currentValue = 0;
            const increment = Math.ceil(finalValue / 50);
            
            const timer = setInterval(() => {
                currentValue += increment;
                if (currentValue >= finalValue) {
                    element.textContent = finalValue;
                    clearInterval(timer);
                } else {
                    element.textContent = currentValue;
                }
            }, 20);
        });
    }

    initCharts() {
        const isDark = document.documentElement.classList.contains('dark');
        const textColor = isDark ? '#e5e7eb' : '#374151';
        const gridColor = isDark ? '#374151' : '#e5e7eb';

        this.createPieChart(textColor);
        this.createDonutChart(textColor);
        this.createBarChart(textColor, gridColor);
        this.createLineChart(textColor, gridColor);
        this.createAreaChart(textColor, gridColor);
    }

    createPieChart(textColor) {
        const products = this.dataManager.getProducts();
        const categories = {};

        products.forEach(product => {
            categories[product.category] = (categories[product.category] || 0) + 1;
        });

        const options = {
            series: Object.values(categories),
            labels: Object.keys(categories).map(cat => cat.charAt(0).toUpperCase() + cat.slice(1)),
            chart: {
                type: 'pie',
                height: 350,
                background: 'transparent'
            },
            colors: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'],
            legend: {
                labels: {
                    colors: textColor
                }
            },
            responsive: [{
                breakpoint: 480,
                options: {
                    chart: {
                        width: 300
                    },
                    legend: {
                        position: 'bottom'
                    }
                }
            }]
        };

        this.charts.pie = new ApexCharts(document.getElementById('pieChart'), options);
        this.charts.pie.render();
    }

    createDonutChart(textColor) {
        const orders = this.dataManager.getOrders();
        const statusCount = {
            pending: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0
        };

        orders.forEach(order => {
            statusCount[order.status]++;
        });

        const options = {
            series: Object.values(statusCount),
            labels: ['En attente', 'Expédié', 'Livré', 'Annulé'],
            chart: {
                type: 'donut',
                height: 350,
                background: 'transparent'
            },
            colors: ['#f59e0b', '#3b82f6', '#10b981', '#ef4444'],
            legend: {
                labels: {
                    colors: textColor
                }
            },
            plotOptions: {
                pie: {
                    donut: {
                        size: '65%'
                    }
                }
            },
            responsive: [{
                breakpoint: 480,
                options: {
                    chart: {
                        width: 300
                    },
                    legend: {
                        position: 'bottom'
                    }
                }
            }]
        };

        this.charts.donut = new ApexCharts(document.getElementById('donutChart'), options);
        this.charts.donut.render();
    }

    createBarChart(textColor, gridColor) {
        // Simuler des ventes mensuelles
        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];
        const sales = [45, 52, 38, 65, 72, 58];

        const options = {
            series: [{
                name: 'Ventes',
                data: sales
            }],
            chart: {
                type: 'bar',
                height: 350,
                background: 'transparent',
                toolbar: {
                    show: false
                }
            },
            colors: ['#10b981'],
            plotOptions: {
                bar: {
                    borderRadius: 8,
                    columnWidth: '50%'
                }
            },
            dataLabels: {
                enabled: false
            },
            xaxis: {
                categories: months,
                labels: {
                    style: {
                        colors: textColor
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: textColor
                    }
                }
            },
            grid: {
                borderColor: gridColor
            }
        };

        this.charts.bar = new ApexCharts(document.getElementById('barChart'), options);
        this.charts.bar.render();
    }

    createLineChart(textColor, gridColor) {
        // Simuler l'évolution des revenus
        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];
        const revenue = [1200, 1900, 1500, 2300, 2800, 2400];

        const options = {
            series: [{
                name: 'Revenus',
                data: revenue
            }],
            chart: {
                type: 'line',
                height: 350,
                background: 'transparent',
                toolbar: {
                    show: false
                }
            },
            colors: ['#3b82f6'],
            stroke: {
                curve: 'smooth',
                width: 3
            },
            markers: {
                size: 5,
                colors: ['#3b82f6'],
                strokeWidth: 2,
                hover: {
                    size: 7
                }
            },
            xaxis: {
                categories: months,
                labels: {
                    style: {
                        colors: textColor
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: textColor
                    },
                    formatter: (value) => `$${value}`
                }
            },
            grid: {
                borderColor: gridColor
            }
        };

        this.charts.line = new ApexCharts(document.getElementById('lineChart'), options);
        this.charts.line.render();
    }

    createAreaChart(textColor, gridColor) {
        // Simuler le trafic utilisateurs
        const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
        const visitors = [320, 430, 520, 590, 480, 410, 500];

        const options = {
            series: [{
                name: 'Visiteurs',
                data: visitors
            }],
            chart: {
                type: 'area',
                height: 350,
                background: 'transparent',
                toolbar: {
                    show: false
                }
            },
            colors: ['#8b5cf6'],
            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.7,
                    opacityTo: 0.3,
                    stops: [0, 90, 100]
                }
            },
            stroke: {
                curve: 'smooth',
                width: 2
            },
            xaxis: {
                categories: days,
                labels: {
                    style: {
                        colors: textColor
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: textColor
                    }
                }
            },
            grid: {
                borderColor: gridColor
            },
            dataLabels: {
                enabled: false
            }
        };

        this.charts.area = new ApexCharts(document.getElementById('areaChart'), options);
        this.charts.area.render();
    }

    attachEventListeners() {
        // Export DB.json Button (Admin only)
        const exportDBBtn = document.getElementById('exportDBBtn');
        if (exportDBBtn) {
            exportDBBtn.addEventListener('click', () => {
                this.dataManager.exportDBJson();
                Swal.fire({
                    icon: 'success',
                    title: 'Export réussi !',
                    text: 'Le fichier DB.json a été téléchargé',
                    timer: 2000,
                    showConfirmButton: false
                });
            });
        }

        // Reset Data Button (Admin only)
        const resetBtn = document.getElementById('resetDataBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetData());
        }

        // Refresh Dashboard Button
        const refreshBtn = document.getElementById('refreshDashboardBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                refreshBtn.querySelector('i').classList.add('fa-spin');
                this.refreshKPIs();
                setTimeout(() => {
                    refreshBtn.querySelector('i').classList.remove('fa-spin');
                }, 1000);
            });
        }

        // Observer pour le changement de thème
        const observer = new MutationObserver(() => {
            this.updateChartsTheme();
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        // Écouter les mises à jour des commandes
        window.addEventListener('ordersUpdated', () => {
            this.refreshKPIs();
        });

        // Écouter les changements de localStorage pour les commandes
        window.addEventListener('storage', (e) => {
            if (e.key === 'shophub_orders') {
                this.refreshKPIs();
            }
        });

        // Rafraîchir les KPIs toutes les 10 secondes si on est sur le dashboard
        if (window.location.pathname.includes('dashboard.html')) {
            setInterval(() => {
                this.refreshKPIs();
            }, 10000);
        }
    }

    refreshKPIs() {
        // Recharger les données et mettre à jour les KPIs
        const orders = this.dataManager.getOrders();
        const customers = this.dataManager.getCustomers();
        const products = this.dataManager.getProducts();

        // Total Orders
        document.getElementById('totalOrders').textContent = orders.length;

        // Total Revenue - calculer avec tous les statuts sauf cancelled
        const validOrders = orders.filter(order => order.status !== 'cancelled');
        const totalRevenue = validOrders.reduce((sum, order) => {
            const amount = parseFloat(order.totalAmount) || 0;
            return sum + amount;
        }, 0);
        document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;

        // Active Customers
        document.getElementById('activeCustomers').textContent = customers.length;

        // Pending Orders
        const pendingOrders = orders.filter(o => o.status === 'pending').length;
        document.getElementById('pendingOrders').textContent = pendingOrders;

        // Top Product
        const productSales = {};
        orders.forEach(order => {
            if (order.status !== 'cancelled') {
                order.items.forEach(item => {
                    productSales[item.productId] = (productSales[item.productId] || 0) + item.quantity;
                });
            }
        });

        const topProductId = Object.keys(productSales).reduce((a, b) => 
            productSales[a] > productSales[b] ? a : b, null
        );

        if (topProductId) {
            const topProduct = products.find(p => p.id == topProductId);
            document.getElementById('topProduct').textContent = topProduct?.title?.substring(0, 20) || '-';
        } else {
            document.getElementById('topProduct').textContent = '-';
        }

        // Mettre à jour les graphiques
        this.updateCharts();
    }

    updateCharts() {
        const isDark = document.documentElement.classList.contains('dark');
        const textColor = isDark ? '#e5e7eb' : '#374151';
        const gridColor = isDark ? '#374151' : '#e5e7eb';

        // Mettre à jour le graphique donut avec les nouveaux statuts
        const orders = this.dataManager.getOrders();
        const statusCount = {
            pending: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0
        };

        orders.forEach(order => {
            statusCount[order.status]++;
        });

        if (this.charts.donut) {
            this.charts.donut.updateSeries(Object.values(statusCount));
        }
    }

    updateChartsTheme() {
        const isDark = document.documentElement.classList.contains('dark');
        const textColor = isDark ? '#e5e7eb' : '#374151';
        const gridColor = isDark ? '#374151' : '#e5e7eb';

        // Mettre à jour les couleurs des graphiques
        Object.values(this.charts).forEach(chart => {
            chart.updateOptions({
                xaxis: {
                    labels: {
                        style: {
                            colors: textColor
                        }
                    }
                },
                yaxis: {
                    labels: {
                        style: {
                            colors: textColor
                        }
                    }
                },
                grid: {
                    borderColor: gridColor
                },
                legend: {
                    labels: {
                        colors: textColor
                    }
                }
            });
        });
    }

    async resetData() {
        if (confirm('Êtes-vous sûr de vouloir réinitialiser toutes les données ?')) {
            await this.dataManager.resetAllData();
            location.reload();
        }
    }
}

// Initialiser le dashboard
document.addEventListener('DOMContentLoaded', () => {
    new Dashboard();
});

export { Dashboard };