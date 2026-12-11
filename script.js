const initialRange = document.getElementById('initialDeposit');
const initialNum = document.getElementById('initialDepositNum');
const monthlyRange = document.getElementById('monthlyContribution');
const monthlyNum = document.getElementById('monthlyContributionNum');
const rateRange = document.getElementById('interestRate');
const rateNum = document.getElementById('interestRateNum');
const yearsRange = document.getElementById('years');
const yearsNum = document.getElementById('yearsNum');
const freqSelect = document.getElementById('compoundFreq');

let chartInstance = null;

// Slider සහ Number box එකිනෙකට සම්බන්ධ කිරීම
function syncInputs(rangeEl, numEl) {
  rangeEl.addEventListener('input', () => {
    numEl.value = rangeEl.value;
    calculate();
  });
  numEl.addEventListener('input', () => {
    rangeEl.value = numEl.value;
    calculate();
  });
}

syncInputs(initialRange, initialNum);
syncInputs(monthlyRange, monthlyNum);
syncInputs(rateRange, rateNum);
syncInputs(yearsRange, yearsNum);
freqSelect.addEventListener('change', calculate);

function formatCurrency(num) {
  return 'Rs. ' + Math.round(num).toLocaleString('en-US');
}

function calculate() {
  const P = parseFloat(initialNum.value) || 0;
  const PMT = parseFloat(monthlyNum.value) || 0;
  const r = (parseFloat(rateNum.value) || 0) / 100;
  const years = parseInt(yearsNum.value) || 1;
  const n = parseInt(freqSelect.value);

  let balance = P;
  let totalPrincipal = P;

  const labels = ['ආරම්භය'];
  const principalData = [P];
  const interestData = [0];
  const scheduleBody = document.getElementById('scheduleBody');
  scheduleBody.innerHTML = '';

  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      balance += PMT;
      totalPrincipal += PMT;

      if (n === 12) {
        balance += balance * (r / 12);
      } else if (n === 1 && m === 12) {
        balance += balance * r;
      }
    }

    const totalInterest = balance - totalPrincipal;
    labels.push('වසර ' + y);
    principalData.push(Math.round(totalPrincipal));
    interestData.push(Math.round(totalInterest));

    // වගුවට පේළියක් එකතු කිරීම
    const row = `
      <tr>
        <td>${y}</td>
        <td>${Math.round(totalPrincipal).toLocaleString('en-US')}</td>
        <td>${Math.round(totalInterest).toLocaleString('en-US')}</td>
        <td><strong>${Math.round(balance).toLocaleString('en-US')}</strong></td>
      </tr>
    `;
    scheduleBody.insertAdjacentHTML('beforeend', row);
  }

  document.getElementById('totalPrincipal').textContent = formatCurrency(totalPrincipal);
  document.getElementById('totalInterest').textContent = formatCurrency(balance - totalPrincipal);
  document.getElementById('finalBalance').textContent = formatCurrency(balance);

  updateChart(labels, principalData, interestData);
}

function updateChart(labels, principalData, interestData) {
  const ctx = document.getElementById('growthChart').getContext('2d');
  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'තැන්පත් කළ මුදල (Rs.)',
          data: principalData,
          backgroundColor: '#93c5fd',
        },
        {
          label: 'උපයාගත් පොලිය (Rs.)',
          data: interestData,
          backgroundColor: '#10b981',
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { stacked: true },
        y: { stacked: true }
      }
    }
  });
}

// මුල් වරට ගණනය කිරීම ක්‍රියාත්මක කිරීම
calculate();