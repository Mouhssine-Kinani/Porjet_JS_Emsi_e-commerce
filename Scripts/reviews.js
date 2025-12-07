import { DataManager } from './dataManager.js';
import { AuthManager } from './auth.js';

class ReviewsManager {
    constructor() {
        this.dataManager = new DataManager();
        this.reviews = [];
        this.init();
    }

    async init() {
        if (!AuthManager.isAuthenticated()) {
            window.location.href = '../index.html';
            return;
        }
        await this.dataManager.loadAllData();
        this.reviews = this.dataManager.getReviews();
        this.renderTable();
        this.attachEventListeners();
    }

    renderStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += i <= rating ? '★' : '☆';
        }
        return stars;
    }

    renderTable() {
        const tbody = document.getElementById('reviewsTableBody');
        const isAdmin = AuthManager.hasRole('admin');
        tbody.innerHTML = this.reviews.map(review => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td class="px-6 py-4">${review.id}</td>
                <td class="px-6 py-4">${review.customerName}</td>
                <td class="px-6 py-4 text-sm text-gray-600">Produit #${review.productId}</td>
                <td class="px-6 py-4"><span class="text-yellow-500 text-lg">${this.renderStars(review.rating)}</span></td>
                <td class="px-6 py-4 text-sm max-w-xs truncate">${review.comment}</td>
                <td class="px-6 py-4 text-sm">${new Date(review.createdAt).toLocaleDateString('fr-FR')}</td>
                <td class="px-6 py-4 text-right">
                    <button onclick="window.reviewsManager.viewReview(${review.id})" class="text-blue-600 hover:text-blue-900 mx-1"><i class="fas fa-eye"></i></button>
                    ${isAdmin ? `
                    <button onclick="window.reviewsManager.deleteReview(${review.id})" class="text-red-600 hover:text-red-900 mx-1"><i class="fas fa-trash"></i></button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    }

    attachEventListeners() {
        document.getElementById('searchInput').addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            this.reviews = this.dataManager.getReviews().filter(r => 
                r.customerName.toLowerCase().includes(query) || r.comment.toLowerCase().includes(query)
            );
            this.renderTable();
        });

        document.getElementById('ratingFilter').addEventListener('change', (e) => {
            const rating = e.target.value;
            if (!rating) {
                this.reviews = this.dataManager.getReviews();
            } else {
                this.reviews = this.dataManager.getReviews().filter(r => r.rating == rating);
            }
            this.renderTable();
        });

        document.getElementById('exportCSVBtn').addEventListener('click', () => {
            this.dataManager.exportToCSV(this.reviews, 'reviews');
        });
    }

    async viewReview(id) {
        const review = this.dataManager.getReviewById(id);
        await Swal.fire({
            title: 'Avis de ' + review.customerName,
            html: `
                <div class="text-left space-y-3">
                    <p><strong>Produit ID:</strong> ${review.productId}</p>
                    <p><strong>Note:</strong> <span class="text-yellow-500 text-xl">${this.renderStars(review.rating)}</span> (${review.rating}/5)</p>
                    <p><strong>Commentaire:</strong></p>
                    <p class="text-gray-600">${review.comment}</p>
                    <p><strong>Date:</strong> ${new Date(review.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
            `,
            width: '500px',
            confirmButtonColor: '#10b981'
        });
    }

    async deleteReview(id) {
        const result = await Swal.fire({
            title: 'Supprimer cet avis ?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Supprimer'
        });

        if (result.isConfirmed) {
            this.dataManager.deleteReview(id);
            this.reviews = this.dataManager.getReviews();
            this.renderTable();
            Swal.fire({ icon: 'success', title: 'Supprimé', timer: 1500 });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.reviewsManager = new ReviewsManager();
});

export { ReviewsManager };