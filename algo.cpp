#include <iostream>
#include <vector>
#include <iomanip>
using namespace std;

// ---------------- STRUCT ----------------
struct Stock {
    string name;
    vector<int> prices;
    int cost;
    int risk;
    int expectedReturn;
};

// ---------------- DAY 2: TRADING PROFIT ----------------
int multiTransactionProfit(vector<int>& prices) {
    int profit = 0;
    for (int i = 1; i < prices.size(); i++) {
        if (prices[i] > prices[i - 1]) {
            profit += prices[i] - prices[i - 1];
        }
    }
    return profit;
}

// ---------------- DAY 3 + DAY 4: 2D KNAPSACK + BACKTRACKING ----------------
pair<int, vector<int>> knapsack2D(vector<Stock>& stocks, int budget, int maxRisk) {

    int n = stocks.size();

    vector<vector<int>> dp(budget + 1, vector<int>(maxRisk + 1, 0));

    // Track decisions
    vector<vector<vector<bool>>> take(
        n, vector<vector<bool>>(budget + 1, vector<bool>(maxRisk + 1, false))
    );

    // Fill DP
    for (int i = 0; i < n; i++) {
        int cost = stocks[i].cost;
        int risk = stocks[i].risk;
        int value = stocks[i].expectedReturn;

        for (int b = budget; b >= cost; b--) {
            for (int r = maxRisk; r >= risk; r--) {
                if (dp[b][r] < value + dp[b - cost][r - risk]) {
                    dp[b][r] = value + dp[b - cost][r - risk];
                    take[i][b][r] = true;
                }
            }
        }
    }

    // Backtracking
    vector<int> selected;
    int b = budget, r = maxRisk;

    for (int i = n - 1; i >= 0; i--) {
        if (take[i][b][r]) {
            selected.push_back(i);
            b -= stocks[i].cost;
            r -= stocks[i].risk;
        }
    }

    return {dp[budget][maxRisk], selected};
}

// (Unused, but kept for completeness)
int kadane(vector<int>& arr) {
    int maxSum = arr[0];
    int currentSum = arr[0];

    for (int i = 1; i < arr.size(); i++) {
        currentSum = max(arr[i], currentSum + arr[i]);
        maxSum = max(maxSum, currentSum);
    }

    return maxSum;
}  // <-- Missing brace was added here

// ---------------- MAIN ----------------
int main() {

    int n;
    cout << "Enter number of stocks:\n";
    cin >> n;

    vector<Stock> stocks;

    // -------- INPUT --------
    for (int i = 0; i < n; i++) {

        Stock s;

        cout << "\nEnter name of stock " << i + 1 << ":\n";
        cin >> s.name;

        cout << "Enter cost and risk:\n";
        cin >> s.cost >> s.risk;

        int t;
        cout << "Enter number of days:\n";
        cin >> t;

        cout << "Enter prices (" << t << " values):\n";
        s.prices.resize(t);

        for (int j = 0; j < t; j++) {
            cin >> s.prices[j];
        }

        stocks.push_back(s);
    }

    int budget, maxRisk;
    cout << "\nEnter total budget and max risk:\n";
    cin >> budget >> maxRisk;

    // -------- DAY 2: COMPUTE RETURNS --------
    for (auto &s : stocks) {
        s.expectedReturn = multiTransactionProfit(s.prices);
    }

    // -------- DISPLAY INPUT --------
    cout << "\n================ INPUT SUMMARY ================\n";

    for (auto &s : stocks) {

        cout << "---------------------------------------------\n";

        cout << left << setw(15) << "Stock Name" << ": " << s.name << "\n";

        cout << left << setw(15) << "Prices" << ": ";
        for (int p : s.prices) cout << p << " ";
        cout << "\n";

        cout << left << setw(15) << "Cost" << ": " << s.cost << "\n";
        cout << left << setw(15) << "Risk" << ": " << s.risk << "\n";
        cout << left << setw(15) << "Return" << ": " << s.expectedReturn << "\n";
    }

    cout << "---------------------------------------------\n";
    cout << left << setw(15) << "Total Budget" << ": " << budget << "\n";
    cout << left << setw(15) << "Max Risk" << ": " << maxRisk << "\n";

    // -------- DAY 3 + DAY 4: OPTIMIZATION --------
    auto result = knapsack2D(stocks, budget, maxRisk);

    int maxReturn = result.first;
    vector<int> selected = result.second;

    cout << "\n================ OPTIMIZATION RESULT ================\n";
    cout << left << setw(20) << "Max Return" << ": " << maxReturn << "\n";
    cout << "====================================================\n";

    // -------- DAY 4: SELECTED STOCKS --------
    cout << "\n================ SELECTED STOCKS ================\n";

    for (int idx : selected) {
        cout << stocks[idx].name << " ";
    }

    cout << "\n=================================================\n";

    return 0;
}