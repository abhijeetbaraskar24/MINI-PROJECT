// Payment methods data (EXPANDED with 6 methods)
const paymentMethods = [
    {
        name: "UPI (Google Pay/PhonePe)",
        fees: 0,
        speed: "Instant (2-5 sec)",
        speedValue: 98,
        limit: "1,00,000",
        availability: "24/7, All banks",
        rewards: "Small cashback offers",
        icon: "📱",
        security: "UPI PIN + Device auth"
    },
    {
        name: "Net Banking",
        fees: 0,
        speed: "Instant - 5 min",
        speedValue: 85,
        limit: "5,00,000",
        availability: "24/7, Bank dependent",
        rewards: "No rewards typically",
        icon: "🏦",
        security: "Password + OTP"
    },
    {
        name: "Credit Card",
        fees: "1.5% - 3%",
        speed: "Instant",
        speedValue: 90,
        limit: "Card limit based",
        availability: "24/7",
        rewards: "Reward points, cashback 1-5%",
        icon: "💳",
        security: "CVV + OTP + 3D Secure"
    },
    {
        name: "Digital Wallet (Paytm/Amazon Pay)",
        fees: "0% - 2%",
        speed: "Instant",
        speedValue: 92,
        limit: "10,000 - 1,00,000",
        availability: "24/7",
        rewards: "Wallet cashback, coupons",
        icon: "👛",
        security: "MPIN + OTP"
    },
    {
        name: "BNPL (Buy Now Pay Later)",
        fees: "0% (if paid on time)",
        speed: "Instant",
        speedValue: 88,
        limit: "50,000",
        availability: "24/7",
        rewards: "No late fee benefits",
        icon: "📅",
        security: "KYC + App auth"
    },
    {
        name: "Cryptocurrency (BTC/USDT)",
        fees: "0.5% - 2%",
        speed: "10-30 min",
        speedValue: 65,
        limit: "No limit",
        availability: "24/7",
        rewards: "No rewards",
        icon: "₿",
        security: "Wallet + 2FA"
    }
];

// Populate table
function populateTable() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    paymentMethods.forEach(method => {
        const row = tbody.insertRow();
        const feeClass = method.fees === 0 ? 'fee-free' : 'fee-charge';
        row.innerHTML = `
            <td><strong>${method.icon} ${method.name}</strong></td>
            <td class="${feeClass}">${method.fees === 0 ? '₹0' : method.fees}</td>
            <td>⚡ ${method.speed}</td>
            <td>₹${method.limit}</td>
            <td>${method.availability}</td>
            <td>🎁 ${method.rewards}</td>
            <td>🔒 ${method.security}</td>
        `;
    });
}

// Create chart
let comparisonChart;

function createChart() {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    if (comparisonChart) {
        comparisonChart.destroy();
    }
    
    comparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: paymentMethods.map(m => m.icon + ' ' + m.name.split(' ')[0]),
            datasets: [
                {
                    label: 'Speed Score (Higher = Better)',
                    data: paymentMethods.map(m => m.speedValue),
                    backgroundColor: 'rgba(102, 126, 234, 0.7)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 2,
                    yAxisID: 'y'
                },
                {
                    label: 'Fees (%)',
                    data: paymentMethods.map(m => {
                        if (m.fees === 0) return 0;
                        if (typeof m.fees === 'string') {
                            const match = m.fees.match(/(\d+(?:\.\d+)?)/);
                            return match ? parseFloat(match[0]) : 1.5;
                        }
                        return m.fees;
                    }),
                    backgroundColor: 'rgba(118, 75, 162, 0.7)',
                    borderColor: 'rgba(118, 75, 162, 1)',
                    borderWidth: 2,
                    type: 'line',
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            let value = context.raw;
                            if (context.dataset.label.includes('Fees')) {
                                return `${label}: ${value}%`;
                            }
                            return `${label}: ${value}/100`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Speed Score (Higher = Better)',
                        color: '#667eea'
                    },
                    min: 0,
                    max: 100
                },
                y1: {
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Fees Percentage (%)',
                        color: '#764ba2'
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });
}

// Recommendation engine
function getRecommendation(amount, urgency, preference) {
    let scores = paymentMethods.map(method => {
        let score = 0;
        let reasons = [];
        
        // Fee calculation
        let feePercent = 0;
        if (method.fees === 0) {
            feePercent = 0;
            reasons.push("✓ Zero transaction fees");
        } else if (typeof method.fees === 'string') {
            const match = method.fees.match(/(\d+(?:\.\d+)?)/);
            feePercent = match ? parseFloat(match[0]) : 1.5;
            reasons.push(`⚠️ ${feePercent}% fee applies`);
        }
        
        let feeAmount = (amount * feePercent) / 100;
        
        // Score based on preference
        if (preference === 'lowcost') {
            score = 100 - feePercent * 20;
            if (feePercent === 0) score = 100;
            reasons.unshift(`💰 Lowest cost: saves ₹${feeAmount.toFixed(2)}`);
        } 
        else if (preference === 'fastest') {
            score = method.speedValue;
            reasons.unshift(`⚡ Fastest speed: ${method.speed}`);
        }
        else {
            score = (method.speedValue * 0.6) + ((100 - feePercent * 10) * 0.4);
            reasons.unshift(`⚖️ Balanced: Speed + Low fees`);
        }
        
        // Urgency adjustment
        if (urgency === 'high' && method.speedValue < 90) {
            score -= 30;
            reasons.push("⏰ Not ideal for high urgency");
        } else if (urgency === 'high' && method.speedValue >= 90) {
            score += 20;
            reasons.push("✅ Perfect for urgent payments");
        }
        
        // Amount adjustment
        if (amount > 50000 && method.name.includes("UPI")) {
            score -= 40;
            reasons.push("⚠️ UPI has daily limit of ₹1L for large amounts");
        }
        if (amount > 100000 && method.name.includes("Wallet")) {
            score -= 30;
            reasons.push("⚠️ Wallet may have lower limits for large amounts");
        }
        
        return { method, score, reasons: reasons.slice(0, 3) };
    });
    
    scores.sort((a, b) => b.score - a.score);
    return scores[0];
}

// Display recommendation
function displayRecommendation() {
    const amount = parseFloat(document.getElementById('amount').value);
    const urgency = document.getElementById('urgency').value;
    const preference = document.getElementById('preference').value;
    
    if (isNaN(amount) || amount <= 0) {
        document.getElementById('recommendationResult').innerHTML = `
            <div class="recommendation-card" style="background:#ffe0e0;">
                <h3>⚠️ Invalid Amount</h3>
                <p>Please enter a valid transaction amount.</p>
            </div>
        `;
        return;
    }
    
    const recommendation = getRecommendation(amount, urgency, preference);
    const method = recommendation.method;
    
    let urgencyText = urgency === 'high' ? 'High' : urgency === 'medium' ? 'Medium' : 'Low';
    let preferenceText = preference === 'lowcost' ? 'Lowest Fees' : preference === 'fastest' ? 'Fastest Speed' : 'Balanced';
    
    // Calculate fee amount
    let feePercent = 0;
    if (method.fees !== 0 && typeof method.fees === 'string') {
        const match = method.fees.match(/(\d+(?:\.\d+)?)/);
        feePercent = match ? parseFloat(match[0]) : 0;
    }
    let feeAmount = (amount * feePercent) / 100;
    
    document.getElementById('recommendationResult').innerHTML = `
        <div class="recommendation-card">
            <h3>🎯 Recommended Payment Method</h3>
            <div class="method">${method.icon} ${method.name}</div>
            <div class="reason">
                <strong>Why?</strong><br>
                ${recommendation.reasons.join('<br>')}
                <br><br>
                <strong>📋 Transaction Summary:</strong><br>
                Amount: ₹${amount.toLocaleString()} | Urgency: ${urgencyText} | Preference: ${preferenceText}
                <br>
                ${method.fees === 0 ? '✅ No transaction fees' : `💰 Estimated fees: ₹${feeAmount.toFixed(2)} (${feePercent}%)`}
                <br>
                ⚡ Expected speed: ${method.speed}
                <br>
                🔒 Security: ${method.security}
            </div>
        </div>
    `;
}

// Populate compare dropdowns
function populateCompareDropdowns() {
    const select1 = document.getElementById('compareMethod1');
    const select2 = document.getElementById('compareMethod2');
    
    select1.innerHTML = '<option value="">Select Method 1</option>';
    select2.innerHTML = '<option value="">Select Method 2</option>';
    
    paymentMethods.forEach((method, index) => {
        const option1 = document.createElement('option');
        option1.value = index;
        option1.textContent = `${method.icon} ${method.name}`;
        select1.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = index;
        option2.textContent = `${method.icon} ${method.name}`;
        select2.appendChild(option2);
    });
}

// Compare two methods
function compareMethods() {
    const index1 = document.getElementById('compareMethod1').value;
    const index2 = document.getElementById('compareMethod2').value;
    
    if (index1 === '' || index2 === '') {
        alert('⚠️ Please select both payment methods to compare');
        return;
    }
    
    if (index1 === index2) {
        alert('⚠️ Please select two different payment methods');
        return;
    }
    
    const method1 = paymentMethods[parseInt(index1)];
    const method2 = paymentMethods[parseInt(index2)];
    
    const resultDiv = document.getElementById('compareResult');
    resultDiv.innerHTML = `
        <h4>📊 Comparison: ${method1.icon} ${method1.name} vs ${method2.icon} ${method2.name}</h4>
        <table class="compare-table">
            <tr><td>💰 Fees</td><td class="${method1.fees === 0 ? 'fee-free' : ''}">${method1.fees === 0 ? '₹0' : method1.fees}</td><td class="${method2.fees === 0 ? 'fee-free' : ''}">${method2.fees === 0 ? '₹0' : method2.fees}</td></tr>
            <tr><td>⚡ Speed</td><td>${method1.speed}</td><td>${method2.speed}</td></tr>
            <tr><td>📈 Speed Score</td><td>${method1.speedValue}/100</td><td>${method2.speedValue}/100</td></tr>
            <tr><td>💳 Daily Limit</td><td>₹${method1.limit}</td><td>₹${method2.limit}</td></tr>
            <tr><td>🎁 Rewards</td><td>${method1.rewards}</td><td>${method2.rewards}</td></tr>
            <tr><td>🔒 Security</td><td>${method1.security}</td><td>${method2.security}</td></tr>
        </table>
        <div class="verdict">
            <strong>🏆 Verdict:</strong><br>
            ${method1.speedValue > method2.speedValue ? `✅ ${method1.name} is faster` : `✅ ${method2.name} is faster`}<br>
            ${method1.fees === 0 ? `✅ ${method1.name} has zero fees` : method2.fees === 0 ? `✅ ${method2.name} has zero fees` : `⚠️ Both have fees`}<br>
            ${method1.speedValue > method2.speedValue ? `🏆 Overall: ${method1.name} is recommended` : method2.speedValue > method1.speedValue ? `🏆 Overall: ${method2.name} is recommended` : `🏆 Both are equally good`}
        </div>
    `;
    resultDiv.classList.add('show');
}

// Filter/Search table
function filterTable() {
    const input = document.getElementById('searchInput');
    const filter = input.value.toLowerCase();
    const table = document.getElementById('paymentTable');
    const rows = table.getElementsByTagName('tr');
    
    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(filter) ? '' : 'none';
    }
}

// Download report (Print to PDF)
function downloadReport() {
    window.print();
}

// Dark mode toggle
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const btn = document.querySelector('.dark-mode-toggle');
    if (document.body.classList.contains('dark-mode')) {
        btn.innerHTML = '☀️ Light Mode';
        btn.style.background = "linear-gradient(135deg, #bb86fc 0%, #6200ea 100%)";
    } else {
        btn.innerHTML = '🌙 Dark Mode';
        btn.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    }
}

// Initialize everything on page load
document.addEventListener('DOMContentLoaded', () => {
    populateTable();
    createChart();
    populateCompareDropdowns();
    
    document.getElementById('recommendBtn').addEventListener('click', displayRecommendation);
    
    setTimeout(() => {
        displayRecommendation();
    }, 100);
});

// Responsive chart resize
window.addEventListener('resize', () => {
    if (comparisonChart) {
        comparisonChart.resize();
    }
});