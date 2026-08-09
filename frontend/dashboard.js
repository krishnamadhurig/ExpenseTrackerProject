const token = localStorage.getItem("token");

// SAFE USER PARSE
let user = JSON.parse(localStorage.getItem("user") || "{}");


if (!token) {
  window.location.href = "index.html";
}

// DOM ELEMENTS 
const expenseForm =
  document.getElementById("expenseForm");

const expenseList =
  document.getElementById("expenseList");

const pagination =
  document.getElementById("pagination");

const totalExpense =
  document.getElementById("totalExpense");

const premiumStatus =
  document.getElementById("premiumStatus");

const buyPremiumBtn =
  document.getElementById("buyPremiumBtn");

const leaderboardList =
  document.getElementById("leaderboardList");

const downloadBtn =
  document.getElementById("downloadBtn");

const logoutBtn =
  document.getElementById("logoutBtn");

const welcomeUser =
  document.getElementById("welcomeUser");

const insightText =
  document.getElementById("insightText");

let currentPage = 1;

let expenseChart;

// WELCOME USER
if (user && user.name && welcomeUser) {
  welcomeUser.innerText =
    `👋 Welcome, ${user.name}`;
}

// PREMIUM STATUS
if (user.isPremium) {
  premiumStatus.innerText = "Premium User";
  buyPremiumBtn.style.display = "none";
}

// LOAD EXPENSES
const loadExpenses = async (page = 1) => {
  try {
    const response = await fetch(
      `http://localhost:5000/api/expenses/get-expenses?page=${page}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    expenseList.innerHTML = "";

    let total = 0;

    data.expenses.forEach((expense) => {
      total += Number(expense.amount);

      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${expense.title}</td>
        <td>₹${expense.amount}</td>
        <td>${expense.category}</td>
        <td>${new Date(expense.createdAt).toLocaleDateString()}</td>
        <td>
          <button onclick="deleteExpense('${expense._id}')">
            Delete
          </button>
        </td>
      `;

      expenseList.appendChild(tr);
    });

    totalExpense.innerText = total;

    renderPagination(data.totalPages);

    
    loadChart();



if (user.isPremium) {
  loadInsight();
  loadLeaderboard();
}

   
  } catch (error) {
    console.log(error);
  }
};

// ADD EXPENSE
expenseForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title =
    document.getElementById("title").value;

  const amount =
    document.getElementById("amount").value;

  try {
    const response = await fetch(
      "http://localhost:5000/api/expenses/add-expense",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          amount,
        }),
      }
    );

    const data = await response.json();

    alert(data.message);

    expenseForm.reset();

    loadExpenses(currentPage);
  } catch (error) {
    console.log(error);
  }
});

// DELETE EXPENSE
const deleteExpense = async (id) => {
  try {
    const response = await fetch(
      `http://localhost:5000/api/expenses/delete-expense/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    alert(data.message);

    const remainingRows =
      expenseList.children.length;

    if (remainingRows === 1 && currentPage > 1) {
      currentPage--;
    }

    loadExpenses(currentPage);
  } catch (error) {
    console.log(error);
  }
};

// PAGINATION
const renderPagination = (totalPages) => {
  pagination.innerHTML = "";

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");

    btn.innerText = i;

    btn.addEventListener("click", () => {
      currentPage = i;
      loadExpenses(i);
    });

    pagination.appendChild(btn);
  }
};

// BUY PREMIUM
buyPremiumBtn.addEventListener("click", async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/premium/buy-premium",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    const options = {
      key: data.key_id,
      amount: data.order.amount,
      currency: data.order.currency,
      name: "Expense Tracker",
      description: "Premium Membership",
      order_id: data.order.id,

      handler: async function () {
        await fetch(
          "http://localhost:5000/api/premium/update-status",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        user.isPremium = true;

        localStorage.setItem(
          "user",
          JSON.stringify(user)
        );

        alert("You are premium user now");

        window.location.reload();
      },
    };

    const razor = new Razorpay(options);
    razor.open();
  } catch (error) {
    console.log(error);
  }
});

// LEADERBOARD
const loadLeaderboard = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/premium/leaderboard",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    leaderboardList.innerHTML = "";

    data.forEach((user) => {
      const li = document.createElement("li");

      li.innerHTML =
        `${user.name} - ₹${user.totalExpense}
         ${user.isPremium ? "<span style='color:gold;font-weight:bold;'>⭐ Premium</span>" : ""}
         `;

      leaderboardList.appendChild(li);
    });
  } catch (error) {
    console.log(error);
  }
};

// CHART
const loadChart = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/expenses/category-summary",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    const labels = data.map((item) => item._id);
    const totals = data.map((item) => item.total);

    if (expenseChart) {
      expenseChart.destroy();
    }

    expenseChart = new Chart(
      document.getElementById("expenseChart"),
      {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data: totals,
            },
          ],
        },
      }
    );
  } catch (error) {
    console.log(error);
  }
};

// AI INSIGHT
// AI INSIGHT
const loadInsight = async () => {
  const aiInsightCard =
    document.getElementById("aiInsightCard");

  // Hide for non-premium users
  if (!user.isPremium) {
    aiInsightCard.style.display = "none";
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/expenses/ai-insight",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    aiInsightCard.style.display = "block";

    insightText.innerText = data.insight || "";

  } catch (error) {
    console.log(error);

    aiInsightCard.style.display = "none";
  }
};




// DOWNLOAD REPORT
downloadBtn.addEventListener("click", async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/reports/download",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const blob = await response.blob();

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "expenses.csv";
    a.click();
  } catch (error) {
    console.log(error);
  }
});

// LOGOUT
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
});

// INITIAL LOAD
loadExpenses();