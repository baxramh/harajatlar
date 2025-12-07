// Ma'lumotlarni localStorage'da saqlash
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let totalCost = 0;
let totalItems = 0;

// DOM elementlari
const productName = document.getElementById('productName');
const productPrice = document.getElementById('productPrice');
const productDate = document.getElementById('productDate');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clearBtn');
const chartBtn = document.getElementById('chartBtn');
const saveBtn = document.getElementById('saveBtn');
const connectBtn = document.getElementById('connectBtn');
const tableBody = document.getElementById('tableBody');
const totalCostElement = document.getElementById('totalCost');
const totalItemsElement = document.getElementById('totalItems');
const dailyAverageElement = document.getElementById('dailyAverage');
const chartContainer = document.getElementById('chartContainer');
let expenseChart = null;

// Dastur yuklanganda
document.addEventListener('DOMContentLoaded', function() {
    updateTable();
    calculateSummary();
});

// Mahsulot qo'shish
addBtn.addEventListener('click', function() {
    const name = productName.value.trim();
    const price = parseFloat(productPrice.value);
    const date = productDate.value;

    if (name === '' || isNaN(price) || price <= 0) {
        alert('Iltimos, mahsulot nomi va toʻgʻri narx kiriting!');
        return;
    }

    const expense = {
        id: Date.now(),
        name: name,
        price: price,
        date: date
    };

    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    updateTable();
    calculateSummary();
    clearInputs();
});

// Jadvallarni yangilash
function updateTable() {
    tableBody.innerHTML = '';
    
    expenses.forEach((expense, index) => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${expense.name}</td>
            <td>${expense.price.toLocaleString()} so'm</td>
            <td>${expense.date}</td>
            <td>
                <button class="delete-btn" onclick="deleteExpense(${expense.id})">
                    <i class="fas fa-trash"></i> O'chirish
                </button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Kirish maydonlarini tozalash
function clearInputs() {
    productName.value = '';
    productPrice.value = '';
    productDate.value = new Date().toISOString().split('T')[0];
}

// Xarajatni o'chirish
function deleteExpense(id) {
    if (confirm('Rostan ham bu xarajatni o\'chirmoqchimisiz?')) {
        expenses = expenses.filter(expense => expense.id !== id);
        localStorage.setItem('expenses', JSON.stringify(expenses));
        updateTable();
        calculateSummary();
        if (expenseChart) {
            updateChart();
        }
    }
}

// Hammasini tozalash
clearBtn.addEventListener('click', function() {
    if (confirm('Rostan ham BARCHA xarajatlarni o\'chirmoqchimisiz? Bu amalni bekor qilib bo\'lmaydi!')) {
        expenses = [];
        localStorage.removeItem('expenses');
        updateTable();
        calculateSummary();
        if (expenseChart) {
            expenseChart.destroy();
            chartContainer.style.display = 'none';
        }
    }
});

// Umumiy hisoblash
function calculateSummary() {
    totalCost = expenses.reduce((sum, expense) => sum + expense.price, 0);
    totalItems = expenses.length;
    
    // O'rtacha kunlik xarajat
    const dates = expenses.map(e => e.date);
    const uniqueDays = [...new Set(dates)].length;
    const dailyAverage = uniqueDays > 0 ? totalCost / uniqueDays : 0;
    
    totalCostElement.textContent = `${totalCost.toLocaleString()} so'm`;
    totalItemsElement.textContent = `${totalItems} ta`;
    dailyAverageElement.textContent = `${dailyAverage.toFixed(2).toLocaleString()} so'm`;
}

// Grafik chizish
chartBtn.addEventListener('click', function() {
    chartContainer.style.display = 'block';
    updateChart();
});

function updateChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Mahsulotlar bo'yicha guruhlash
    const products = {};
    expenses.forEach(expense => {
        if (products[expense.name]) {
            products[expense.name] += expense.price;
        } else {
            products[expense.name] = expense.price;
        }
    });
    
    const labels = Object.keys(products);
    const data = Object.values(products);
    const colors = generateColors(labels.length);
    
    if (expenseChart) {
        expenseChart.destroy();
    }
    
    expenseChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: 'white'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${context.label}: ${value.toLocaleString()} so'm (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Ranglar generatsiyasi
function generateColors(count) {
    const colors = [];
    for (let i = 0; i < count; i++) {
        const hue = (i * 137.508) % 360; // Oltin burchak formulasi
        colors.push(`hsl(${hue}, 70%, 60%)`);
    }
    return colors;
}

// Google Sheets bilan ulanish (simulyatsiya)
connectBtn.addEventListener('click', function() {
    alert('Google Sheets bilan ulanish oynasi ochiladi...\n\nAsl ilova uchun Google Sheets API\'ni sozlashingiz kerak.\n\nDEMO: Ma\'lumotlar brauzeringizda saqlanmoqda.');
});

// Google'ga saqlash (simulyatsiya)
saveBtn.addEventListener('click', function() {
    if (expenses.length === 0) {
        alert('Saqlash uchun hech qanday ma\'lumot yoʻq!');
        return;
    }
    
    // Bu yerda aslida Google Sheets API ishlatiladi
    // Demo uchun faqat ogohlantirish
    const dataStr = JSON.stringify(expenses, null, 2);
    const dataSize = new Blob([dataStr]).size;
    
    alert(`Ma'lumotlar Google Sheets'ga saqlandi (simulyatsiya)!\n\n` +
          `Saqlangan ma'lumotlar: ${expenses.length} ta xarajat\n` +
          `Jami summa: ${totalCost.toLocaleString()} so'm\n` +
          `Fayl hajmi: ${(dataSize / 1024).toFixed(2)} KB / 5 MB\n\n` +
          `Haqiqiy ilovada bu Google Sheets API orqali amalga oshiriladi.`);
});

// Tugmalarni bosish animatsiyasi
const buttons = document.querySelectorAll('button');
buttons.forEach(button => {
    button.addEventListener('mousedown', function() {
        this.style.transform = 'scale(0.95)';
    });
    
    button.addEventListener('mouseup', function() {
        this.style.transform = 'scale(1)';
    });
    
    button.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });
});