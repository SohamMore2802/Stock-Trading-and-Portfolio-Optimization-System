#include <iostream>
#include <vector>
#include <string>
#include <map>
#include <unordered_map>
#include <set>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <random>
#include <chrono>
#include <thread>
#include <mutex>
#include <atomic>
#include <queue>
#include <condition_variable>
#include <iomanip>
#include <fstream>
#include <sstream>
#include <memory>
#include <functional>
#include <deque>
#include <bitset>
#include <cstring>
#include <ctime>
#include <mutex>
#include <thread>

// ==================== ORDER & MARKET DATA STRUCTURES ====================

enum class OrderType { MARKET, LIMIT, STOP, STOP_LIMIT };
enum class OrderSide { BUY, SELL };
enum class OrderStatus { PENDING, FILLED, PARTIALLY_FILLED, CANCELLED, REJECTED };

struct Order {
    uint64_t orderId;
    std::string symbol;
    OrderSide side;
    OrderType type;
    double price;
    int quantity;
    int filledQuantity;
    OrderStatus status;
    uint64_t timestamp;
    uint64_t expiryTime;
    
    Order(uint64_t id, const std::string& sym, OrderSide s, OrderType t, 
          double p, int q, uint64_t ts, uint64_t expiry = 0)
        : orderId(id), symbol(sym), side(s), type(t), price(p), quantity(q),
          filledQuantity(0), status(OrderStatus::PENDING), timestamp(ts), expiryTime(expiry) {}
};

struct Trade {
    uint64_t tradeId;
    uint64_t orderId;
    std::string symbol;
    double price;
    int quantity;
    uint64_t timestamp;
};

struct MarketData {
    std::string symbol;
    double bid;
    double ask;
    double lastPrice;
    int bidSize;
    int askSize;
    uint64_t timestamp;
    double volume;
    double vwap;
    double change;
    double changePercent;
};

// ==================== STOCK CLASS ====================

class Stock {
private:
    std::string symbol;
    std::string companyName;
    std::string sector;
    std::vector<double> prices;
    std::vector<double> returns;
    std::vector<uint64_t> timestamps;
    double beta;
    double marketCap;
    double peRatio;
    double dividendYield;
    
public:
    Stock(const std::string& sym, const std::string& name = "", const std::string& sec = "")
        : symbol(sym), companyName(name), sector(sec), beta(1.0), marketCap(0), peRatio(0), dividendYield(0) {}
    
    void addPrice(double price, uint64_t timestamp = 0) {
        prices.push_back(price);
        timestamps.push_back(timestamp);
        updateReturns();
    }
    
    void updateReturns() {
        returns.clear();
        for (size_t i = 1; i < prices.size(); i++) {
            returns.push_back((prices[i] - prices[i-1]) / prices[i-1]);
        }
    }
    
    double getCurrentPrice() const {
        return prices.empty() ? 0.0 : prices.back();
    }
    
    double getMeanReturn() const {
        if (returns.empty()) return 0.0;
        return std::accumulate(returns.begin(), returns.end(), 0.0) / returns.size();
    }
    
    double getVolatility() const {
        if (returns.size() < 2) return 0.0;
        double mean = getMeanReturn();
        double variance = 0.0;
        for (double r : returns) {
            variance += std::pow(r - mean, 2);
        }
        variance /= (returns.size() - 1);
        return std::sqrt(variance);
    }
    
    double getSharpeRatio(double riskFreeRate = 0.02) const {
        double vol = getVolatility();
        if (vol == 0) return 0;
        return (getMeanReturn() - riskFreeRate) / vol;
    }
    
    std::string getSymbol() const { return symbol; }
    std::string getCompanyName() const { return companyName; }
    std::string getSector() const { return sector; }
    const std::vector<double>& getPrices() const { return prices; }
    const std::vector<double>& getReturns() const { return returns; }
    double getBeta() const { return beta; }
    void setBeta(double b) { beta = b; }
};

// ==================== RISK MANAGEMENT ====================

class RiskManager {
private:
    double maxPositionSize;
    double maxDailyLoss;
    double maxDrawdown;
    double maxLeverage;
    double dailyLoss;
    double initialCapital;
    double currentCapital;
    std::unordered_map<std::string, double> positions;
    mutable std::mutex riskMutex;
    std::vector<double> historicalPnL;
    
public:
    RiskManager(double capital, double maxPos = 0.1, double maxLoss = 0.02, 
                double maxDD = 0.15, double maxLev = 2.0)
        : initialCapital(capital), currentCapital(capital), maxPositionSize(maxPos),
          maxDailyLoss(maxLoss), maxDrawdown(maxDD), maxLeverage(maxLev), dailyLoss(0.0) {}
    
    bool canPlaceOrder(const Order& order, double currentPrice) {
        std::lock_guard<std::mutex> lock(riskMutex);
        
        double orderValue = order.quantity * currentPrice;
        
        if (order.side == OrderSide::BUY) {
            double newPositionValue = positions[order.symbol] + orderValue;
            if (newPositionValue > maxPositionSize * currentCapital) {
                std::cout << "❌ Risk check failed: Position size limit exceeded" << std::endl;
                return false;
            }
        }
        
        if (dailyLoss > maxDailyLoss * initialCapital) {
            std::cout << "❌ Risk check failed: Daily loss limit reached" << std::endl;
            return false;
        }
        
        double drawdown = (initialCapital - currentCapital) / initialCapital;
        if (drawdown > maxDrawdown) {
            std::cout << "❌ Risk check failed: Maximum drawdown exceeded" << std::endl;
            return false;
        }
        
        double totalExposure = getTotalExposure();
        if ((totalExposure + orderValue) > maxLeverage * currentCapital) {
            std::cout << "❌ Risk check failed: Leverage limit exceeded" << std::endl;
            return false;
        }
        
        return true;
    }
    
    void updatePnL(double pnl) {
        std::lock_guard<std::mutex> lock(riskMutex);
        currentCapital += pnl;
        historicalPnL.push_back(pnl);
        if (pnl < 0) {
            dailyLoss += std::abs(pnl);
        }
        
        static time_t lastReset = time(nullptr);
        time_t now = time(nullptr);
        if (now - lastReset > 86400) {
            dailyLoss = 0;
            lastReset = now;
        }
    }
    
    double getTotalExposure() {
        double total = 0;
        for (const auto& pos : positions) {
            total += pos.second;
        }
        return total;
    }
    
    double getCurrentCapital() const { return currentCapital; }
    
    double getVar95(double confidenceLevel = 0.95) {
        if (historicalPnL.empty()) return 0;
        
        std::vector<double> sorted = historicalPnL;
        std::sort(sorted.begin(), sorted.end());
        
        int index = static_cast<int>((1 - confidenceLevel) * sorted.size());
        return sorted[index];
    }
    
    void addPosition(const std::string& symbol, double value) {
        std::lock_guard<std::mutex> lock(riskMutex);
        positions[symbol] += value;
    }
    
    void removePosition(const std::string& symbol, double value) {
        std::lock_guard<std::mutex> lock(riskMutex);
        positions[symbol] -= value;
        if (positions[symbol] <= 0) {
            positions.erase(symbol);
        }
    }
    
    void displayRiskMetrics() {
        std::cout << "\n🛡️ RISK METRICS" << std::endl;
        std::cout << std::string(40, '-') << std::endl;
        std::cout << "Current Capital: $" << std::fixed << std::setprecision(2) << currentCapital << std::endl;
        std::cout << "Daily Loss: $" << dailyLoss << std::endl;
        std::cout << "Total Exposure: $" << getTotalExposure() << std::endl;
        std::cout << "Leverage: " << (getTotalExposure() / currentCapital) << "x" << std::endl;
        std::cout << "VaR (95%): $" << getVar95() << std::endl;
    }
};

// ==================== QUANTITATIVE MODELS ====================

class QuantitativeModels {
private:
    std::deque<double> returns;
    int maxWindow;
    
public:
    QuantitativeModels(int window = 1000) : maxWindow(window) {}
    
    double calculateSMA(const std::vector<double>& prices, int period) {
        if (prices.size() < period) return prices.back();
        
        double sum = 0;
        for (int i = prices.size() - period; i < (int)prices.size(); i++) {
            sum += prices[i];
        }
        return sum / period;
    }
    
    double calculateEMA(const std::vector<double>& prices, int period) {
        if (prices.empty()) return 0;
        
        double multiplier = 2.0 / (period + 1);
        double ema = prices[0];
        
        for (size_t i = 1; i < prices.size(); i++) {
            ema = (prices[i] - ema) * multiplier + ema;
        }
        return ema;
    }
    
    double calculateRSI(const std::vector<double>& prices, int period = 14) {
        if (prices.size() < (size_t)period + 1) return 50;
        
        double avgGain = 0, avgLoss = 0;
        
        for (int i = (int)prices.size() - period; i < (int)prices.size(); i++) {
            double change = prices[i] - prices[i-1];
            if (change > 0) {
                avgGain += change;
            } else {
                avgLoss -= change;
            }
        }
        
        avgGain /= period;
        avgLoss /= period;
        
        if (avgLoss == 0) return 100;
        
        double rs = avgGain / avgLoss;
        return 100 - (100 / (1 + rs));
    }
    
    struct MACDResult {
        double macd;
        double signal;
        double histogram;
    };
    
    MACDResult calculateMACD(const std::vector<double>& prices, 
                             int fastPeriod = 12, int slowPeriod = 26, int signalPeriod = 9) {
        MACDResult result{0, 0, 0};
        
        if (prices.size() < (size_t)slowPeriod) return result;
        
        double emaFast = calculateEMA(prices, fastPeriod);
        double emaSlow = calculateEMA(prices, slowPeriod);
        result.macd = emaFast - emaSlow;
        result.signal = result.macd;
        result.histogram = result.macd - result.signal;
        
        return result;
    }
    
    struct BollingerBands {
        double upper;
        double middle;
        double lower;
    };
    
    BollingerBands calculateBollingerBands(const std::vector<double>& prices, int period = 20, double numStdDev = 2) {
        BollingerBands bands{0, 0, 0};
        
        if (prices.size() < (size_t)period) return bands;
        
        bands.middle = calculateSMA(prices, period);
        
        double variance = 0;
        for (int i = (int)prices.size() - period; i < (int)prices.size(); i++) {
            variance += std::pow(prices[i] - bands.middle, 2);
        }
        variance /= period;
        double stddev = std::sqrt(variance);
        
        bands.upper = bands.middle + (numStdDev * stddev);
        bands.lower = bands.middle - (numStdDev * stddev);
        
        return bands;
    }
    
    double arimaPredict(const std::vector<double>& series, int p, int d, int q) {
        if (series.size() < 50) return series.back();
        
        double ar1 = 0.5, ar2 = 0.3;
        double prediction = ar1 * series[series.size() - 1] + ar2 * series[series.size() - 2];
        
        double momentum = (series.back() - series[series.size() - 10]) / series[series.size() - 10];
        prediction *= (1.0 + momentum * 0.1);
        
        return prediction;
    }
    
    double garchVolatility(const std::vector<double>& returns, double omega = 0.000001, 
                           double alpha = 0.1, double beta = 0.85) {
        if (returns.size() < 10) return 0.02;
        
        double variance = 0.0;
        for (size_t i = returns.size() - std::min(returns.size(), size_t(100)); i < returns.size(); i++) {
            variance = omega + alpha * returns[i] * returns[i] + beta * variance;
        }
        
        return std::sqrt(variance);
    }
    
    class KalmanFilter {
    private:
        double x_hat;
        double P;
        double Q;
        double R;
        
    public:
        KalmanFilter(double initial_state = 0.0, double process_noise = 0.01, 
                     double measurement_noise = 0.1)
            : x_hat(initial_state), P(1.0), Q(process_noise), R(measurement_noise) {}
        
        double update(double measurement) {
            double x_hat_minus = x_hat;
            double P_minus = P + Q;
            
            double K = P_minus / (P_minus + R);
            x_hat = x_hat_minus + K * (measurement - x_hat_minus);
            P = (1 - K) * P_minus;
            
            return x_hat;
        }
    };
    
    double calculateSpread(const std::vector<double>& price1, const std::vector<double>& price2) {
        double mean1 = std::accumulate(price1.begin(), price1.end(), 0.0) / price1.size();
        double mean2 = std::accumulate(price2.begin(), price2.end(), 0.0) / price2.size();
        
        double cov = 0.0, var = 0.0;
        for (size_t i = 0; i < price1.size(); i++) {
            cov += (price1[i] - mean1) * (price2[i] - mean2);
            var += (price2[i] - mean2) * (price2[i] - mean2);
        }
        
        double hedgeRatio = cov / var;
        double spread = price1.back() - hedgeRatio * price2.back();
        
        return spread;
    }
    
    double calculateBeta(const std::vector<double>& stockReturns, const std::vector<double>& marketReturns) {
        if (stockReturns.size() != marketReturns.size() || stockReturns.empty()) return 1.0;
        
        double meanStock = std::accumulate(stockReturns.begin(), stockReturns.end(), 0.0) / stockReturns.size();
        double meanMarket = std::accumulate(marketReturns.begin(), marketReturns.end(), 0.0) / marketReturns.size();
        
        double cov = 0, var = 0;
        for (size_t i = 0; i < stockReturns.size(); i++) {
            cov += (stockReturns[i] - meanStock) * (marketReturns[i] - meanMarket);
            var += std::pow(marketReturns[i] - meanMarket, 2);
        }
        
        return var > 0 ? cov / var : 1.0;
    }
    
    class SimpleNeuralNetwork {
    private:
        std::vector<double> weights;
        int inputSize;
        double learningRate;
        
    public:
        SimpleNeuralNetwork(int inputs, double lr = 0.01) : inputSize(inputs), learningRate(lr) {
            std::random_device rd;
            std::mt19937 gen(rd());
            std::normal_distribution<> dist(0.0, 0.1);
            
            for (int i = 0; i <= inputs; i++) {
                weights.push_back(dist(gen));
            }
        }
        
        double predict(const std::vector<double>& features) {
            double sum = weights[inputSize];
            for (int i = 0; i < inputSize && i < (int)features.size(); i++) {
                sum += weights[i] * features[i];
            }
            return 1.0 / (1.0 + std::exp(-sum));
        }
        
        void train(const std::vector<double>& features, double target) {
            double prediction = predict(features);
            double error = target - prediction;
            
            for (int i = 0; i < inputSize && i < (int)features.size(); i++) {
                weights[i] += learningRate * error * prediction * (1 - prediction) * features[i];
            }
            weights[inputSize] += learningRate * error * prediction * (1 - prediction);
        }
    };
};

// ==================== ORDER BOOK MANAGEMENT ====================

class OrderBook {
private:
    struct Level {
        double price;
        int totalSize;
        std::vector<Order*> orders;
        
        bool operator<(const Level& other) const { return price < other.price; }
    };
    
    std::map<double, std::vector<Order*>> bids;
    std::map<double, std::vector<Order*>> asks;
    mutable std::mutex bookMutex;
    
public:
    void addOrder(Order* order) {
        std::lock_guard<std::mutex> lock(bookMutex);
        
        if (order->side == OrderSide::BUY) {
            bids[order->price].push_back(order);
        } else {
            asks[order->price].push_back(order);
        }
    }
    
    void cancelOrder(Order* order) {
        std::lock_guard<std::mutex> lock(bookMutex);
        
        auto& levels = (order->side == OrderSide::BUY) ? bids : asks;
        for (auto& level : levels) {
            auto it = std::find(level.second.begin(), level.second.end(), order);
            if (it != level.second.end()) {
                level.second.erase(it);
                if (level.second.empty()) {
                    levels.erase(level.first);
                }
                break;
            }
        }
    }
    
    double getBestBid() {
        std::lock_guard<std::mutex> lock(bookMutex);
        if (bids.empty()) return 0.0;
        return bids.rbegin()->first;
    }
    
    double getBestAsk() {
        std::lock_guard<std::mutex> lock(bookMutex);
        if (asks.empty()) return 0.0;
        return asks.begin()->first;
    }
    
    double getSpread() {
        return getBestAsk() - getBestBid();
    }
    
    double getMidPrice() {
        return (getBestBid() + getBestAsk()) / 2.0;
    }
    
    double getOrderBookImbalance() {
        std::lock_guard<std::mutex> lock(bookMutex);
        
        double bidVolume = 0, askVolume = 0;
        for (const auto& level : bids) {
            for (const auto& order : level.second) {
                bidVolume += order->quantity - order->filledQuantity;
            }
        }
        
        for (const auto& level : asks) {
            for (const auto& order : level.second) {
                askVolume += order->quantity - order->filledQuantity;
            }
        }
        
        double total = bidVolume + askVolume;
        return total > 0 ? (bidVolume - askVolume) / total : 0;
    }
    
    void displayOrderBook() {
        std::lock_guard<std::mutex> lock(bookMutex);
        
        std::cout << "\n📚 ORDER BOOK" << std::endl;
        std::cout << std::string(40, '-') << std::endl;
        std::cout << "ASKS:" << std::endl;
        int count = 0;
        for (auto it = asks.begin(); it != asks.end() && count < 5; ++it, ++count) {
            std::cout << "  $" << std::fixed << std::setprecision(2) << it->first 
                      << " - " << it->second.size() << " orders" << std::endl;
        }
        
        std::cout << "--- Spread: $" << getSpread() << " ---" << std::endl;
        
        std::cout << "BIDS:" << std::endl;
        count = 0;
        for (auto it = bids.rbegin(); it != bids.rend() && count < 5; ++it, ++count) {
            std::cout << "  $" << std::fixed << std::setprecision(2) << it->first 
                      << " - " << it->second.size() << " orders" << std::endl;
        }
    }
};

// ==================== PORTFOLIO CLASS ====================

class Portfolio {
protected:
    struct Position {
        Stock* stock;
        int shares;
        double purchasePrice;
        double currentValue;
        
        Position(Stock* s, int sh, double price) 
            : stock(s), shares(sh), purchasePrice(price), currentValue(0) {}
    };
    
    std::vector<Position> positions;
    double cash;
    double riskFreeRate;
    std::vector<double> historicalValues;
    std::vector<Trade> tradeHistory;
    
public:
    Portfolio(double initialCash = 10000.0, double rfr = 0.02) 
        : cash(initialCash), riskFreeRate(rfr) {
        historicalValues.push_back(initialCash);
    }
    
    virtual ~Portfolio() {}
    
    void buyStock(Stock* stock, int shares) {
        double cost = shares * stock->getCurrentPrice();
        if (cost > cash) {
            std::cout << "❌ Insufficient funds to buy " << shares 
                      << " shares of " << stock->getSymbol() << std::endl;
            return;
        }
        
        positions.emplace_back(stock, shares, stock->getCurrentPrice());
        cash -= cost;
        
        Trade trade;
        trade.tradeId = tradeHistory.size() + 1;
        trade.orderId = 0;
        trade.symbol = stock->getSymbol();
        trade.price = stock->getCurrentPrice();
        trade.quantity = shares;
        trade.timestamp = getCurrentTimestamp();
        tradeHistory.push_back(trade);
        
        std::cout << "✅ BOUGHT " << shares << " shares of " << stock->getSymbol() 
                  << " @ $" << std::fixed << std::setprecision(2) << stock->getCurrentPrice() 
                  << " | Cost: $" << cost << std::endl;
    }
    
    void sellStock(const std::string& symbol, int shares) {
        for (auto it = positions.begin(); it != positions.end(); ++it) {
            if (it->stock->getSymbol() == symbol) {
                if (it->shares >= shares) {
                    double revenue = shares * it->stock->getCurrentPrice();
                    cash += revenue;
                    it->shares -= shares;
                    
                    Trade trade;
                    trade.tradeId = tradeHistory.size() + 1;
                    trade.orderId = 0;
                    trade.symbol = symbol;
                    trade.price = it->stock->getCurrentPrice();
                    trade.quantity = shares;
                    trade.timestamp = getCurrentTimestamp();
                    tradeHistory.push_back(trade);
                    
                    if (it->shares == 0) {
                        positions.erase(it);
                    }
                    
                    std::cout << "✅ SOLD " << shares << " shares of " << symbol 
                              << " @ $" << std::fixed << std::setprecision(2) << it->stock->getCurrentPrice()
                              << " | Revenue: $" << revenue << std::endl;
                    return;
                } else {
                    std::cout << "❌ Insufficient shares to sell" << std::endl;
                    return;
                }
            }
        }
        std::cout << "❌ Stock " << symbol << " not found in portfolio" << std::endl;
    }
    
    double getPortfolioValue() const {
        double value = cash;
        for (const auto& pos : positions) {
            value += pos.shares * pos.stock->getCurrentPrice();
        }
        return value;
    }
    
    void updateHistoricalValue() {
        historicalValues.push_back(getPortfolioValue());
        if (historicalValues.size() > 1000) {
            historicalValues.erase(historicalValues.begin());
        }
    }
    
    std::vector<double> getWeights() const {
        double totalValue = getPortfolioValue();
        std::vector<double> weights;
        
        for (const auto& pos : positions) {
            double positionValue = pos.shares * pos.stock->getCurrentPrice();
            weights.push_back(positionValue / totalValue);
        }
        
        return weights;
    }
    
    double getExpectedReturn() const {
        double totalReturn = 0.0;
        double totalValue = getPortfolioValue();
        
        if (totalValue == 0) return 0;
        
        for (const auto& pos : positions) {
            double weight = (pos.shares * pos.stock->getCurrentPrice()) / totalValue;
            totalReturn += weight * pos.stock->getMeanReturn();
        }
        return totalReturn;
    }
    
    double getPortfolioVariance() const {
        if (positions.size() < 2) return 0.0;
        
        std::vector<Stock*> stocks;
        for (const auto& pos : positions) {
            stocks.push_back(pos.stock);
        }
        
        auto covMatrix = calculateCovarianceMatrix(stocks);
        auto weights = getWeights();
        
        double variance = 0.0;
        for (size_t i = 0; i < weights.size(); i++) {
            for (size_t j = 0; j < weights.size(); j++) {
                variance += weights[i] * weights[j] * covMatrix[i][j];
            }
        }
        
        return variance;
    }
    
    double getSharpeRatio() const {
        double expectedReturn = getExpectedReturn();
        double volatility = std::sqrt(getPortfolioVariance());
        if (volatility == 0) return 0.0;
        return (expectedReturn - riskFreeRate) / volatility;
    }
    
    double getSortinoRatio() const {
        double expectedReturn = getExpectedReturn();
        double downsideDeviation = calculateDownsideDeviation();
        if (downsideDeviation == 0) return 0.0;
        return (expectedReturn - riskFreeRate) / downsideDeviation;
    }
    
    double getMaximumDrawdown() const {
        if (historicalValues.empty()) return 0.0;
        
        double peak = historicalValues[0];
        double maxDrawdown = 0.0;
        
        for (double value : historicalValues) {
            if (value > peak) peak = value;
            double drawdown = (peak - value) / peak;
            if (drawdown > maxDrawdown) maxDrawdown = drawdown;
        }
        
        return maxDrawdown;
    }
    
    double getCalmarRatio() const {
        double annualizedReturn = getExpectedReturn() * 252;
        double maxDD = getMaximumDrawdown();
        return maxDD > 0 ? annualizedReturn / maxDD : 0.0;
    }
    
    void displayPortfolio() const {
        std::cout << "\n" << std::string(70, '=') << std::endl;
        std::cout << "                    💼 PORTFOLIO SUMMARY" << std::endl;
        std::cout << std::string(70, '=') << std::endl;
        std::cout << std::fixed << std::setprecision(2);
        
        if (positions.empty()) {
            std::cout << "No positions held" << std::endl;
        } else {
            std::cout << std::left << std::setw(10) << "Symbol" 
                      << std::setw(10) << "Shares"
                      << std::setw(12) << "Avg Price"
                      << std::setw(12) << "Current"
                      << std::setw(14) << "Value"
                      << std::setw(14) << "P&L"
                      << std::setw(10) << "Return%" << std::endl;
            std::cout << std::string(80, '-') << std::endl;
            
            for (const auto& pos : positions) {
                double currentValue = pos.shares * pos.stock->getCurrentPrice();
                double costBasis = pos.shares * pos.purchasePrice;
                double profitLoss = currentValue - costBasis;
                double returnPct = (profitLoss / costBasis) * 100;
                
                std::cout << std::left << std::setw(10) << pos.stock->getSymbol()
                          << std::setw(10) << pos.shares
                          << "$" << std::setw(11) << pos.purchasePrice
                          << "$" << std::setw(11) << pos.stock->getCurrentPrice()
                          << "$" << std::setw(13) << currentValue
                          << "$" << std::setw(13) << profitLoss
                          << std::setw(9) << returnPct << "%" << std::endl;
            }
        }
        
        std::cout << std::string(80, '-') << std::endl;
        std::cout << "Cash Balance: $" << cash << std::endl;
        std::cout << "Total Value: $" << getPortfolioValue() << std::endl;
        std::cout << std::string(70, '=') << std::endl;
        
        displayMetrics();
    }
    
    void displayMetrics() const {
        std::cout << "\n📊 PERFORMANCE METRICS" << std::endl;
        std::cout << std::string(40, '-') << std::endl;
        std::cout << "Expected Return: " << std::setw(8) << (getExpectedReturn() * 100) << "%" << std::endl;
        std::cout << "Volatility:      " << std::setw(8) << (std::sqrt(getPortfolioVariance()) * 100) << "%" << std::endl;
        std::cout << "Sharpe Ratio:    " << std::setw(8) << getSharpeRatio() << std::endl;
        std::cout << "Sortino Ratio:   " << std::setw(8) << getSortinoRatio() << std::endl;
        std::cout << "Max Drawdown:    " << std::setw(8) << (getMaximumDrawdown() * 100) << "%" << std::endl;
        std::cout << "Calmar Ratio:    " << std::setw(8) << getCalmarRatio() << std::endl;
    }
    
    const std::vector<Trade>& getTradeHistory() const { return tradeHistory; }
    double getCash() const { return cash; }
    
protected:
    std::vector<std::vector<double>> calculateCovarianceMatrix(const std::vector<Stock*>& stocks) const {
        size_t n = stocks.size();
        std::vector<std::vector<double>> covMatrix(n, std::vector<double>(n, 0.0));
        
        // Find minimum length of return series
        size_t minLen = stocks[0]->getReturns().size();
        for (auto stock : stocks) {
            minLen = std::min(minLen, stock->getReturns().size());
        }
        
        std::vector<std::vector<double>> alignedReturns(n);
        for (size_t i = 0; i < n; i++) {
            const auto& returns = stocks[i]->getReturns();
            alignedReturns[i] = std::vector<double>(
                returns.end() - minLen, returns.end());
        }
        
        std::vector<double> means(n);
        for (size_t i = 0; i < n; i++) {
            means[i] = std::accumulate(alignedReturns[i].begin(), 
                                      alignedReturns[i].end(), 0.0) / minLen;
        }
        
        for (size_t i = 0; i < n; i++) {
            for (size_t j = 0; j < n; j++) {
                double cov = 0.0;
                for (size_t k = 0; k < minLen; k++) {
                    cov += (alignedReturns[i][k] - means[i]) * 
                           (alignedReturns[j][k] - means[j]);
                }
                covMatrix[i][j] = cov / (minLen - 1);
            }
        }
        
        return covMatrix;
    }
    
    double calculateDownsideDeviation() const {
        std::vector<double> returns;
        for (size_t i = 1; i < historicalValues.size(); i++) {
            returns.push_back((historicalValues[i] - historicalValues[i-1]) / historicalValues[i-1]);
        }
        
        double targetReturn = 0;
        double squaredLosses = 0.0;
        int lossCount = 0;
        
        for (double ret : returns) {
            if (ret < targetReturn) {
                squaredLosses += std::pow(ret - targetReturn, 2);
                lossCount++;
            }
        }
        
        return lossCount > 0 ? std::sqrt(squaredLosses / lossCount) : 0.0;
    }
    
    uint64_t getCurrentTimestamp() {
        return std::chrono::duration_cast<std::chrono::milliseconds>(
            std::chrono::system_clock::now().time_since_epoch()).count();
    }
};

// ==================== PORTFOLIO OPTIMIZER ====================

class PortfolioOptimizer {
private:
    std::vector<Stock*> stocks;
    std::vector<std::vector<double>> covarianceMatrix;
    std::vector<double> expectedReturns;
    QuantitativeModels quantModels;
    
public:
    PortfolioOptimizer(const std::vector<Stock*>& stockList) : stocks(stockList) {
        calculateStatistics();
    }
    
    void calculateStatistics() {
        for (auto stock : stocks) {
            expectedReturns.push_back(stock->getMeanReturn());
        }
        
        size_t n = stocks.size();
        covarianceMatrix = std::vector<std::vector<double>>(n, std::vector<double>(n, 0.0));
        
        size_t minLen = stocks[0]->getReturns().size();
        for (auto stock : stocks) {
            minLen = std::min(minLen, stock->getReturns().size());
        }
        
        std::vector<std::vector<double>> returns(n);
        for (size_t i = 0; i < n; i++) {
            const auto& stockReturns = stocks[i]->getReturns();
            returns[i] = std::vector<double>(
                stockReturns.end() - minLen, stockReturns.end());
        }
        
        std::vector<double> means(n);
        for (size_t i = 0; i < n; i++) {
            means[i] = std::accumulate(returns[i].begin(), returns[i].end(), 0.0) / minLen;
        }
        
        for (size_t i = 0; i < n; i++) {
            for (size_t j = 0; j < n; j++) {
                double cov = 0.0;
                for (size_t k = 0; k < minLen; k++) {
                    cov += (returns[i][k] - means[i]) * (returns[j][k] - means[j]);
                }
                covarianceMatrix[i][j] = cov / (minLen - 1);
            }
        }
    }
    
    std::vector<double> optimizePortfolio(double targetReturn = 0.0) {
        size_t n = stocks.size();
        std::vector<double> weights(n, 1.0 / n);
        
        double learningRate = 0.0001;
        int iterations = 1000;
        
        for (int iter = 0; iter < iterations; iter++) {
            std::vector<double> gradient(n, 0.0);
            
            for (size_t i = 0; i < n; i++) {
                for (size_t j = 0; j < n; j++) {
                    gradient[i] += 2 * weights[j] * covarianceMatrix[i][j];
                }
            }
            
            if (targetReturn > 0) {
                double currentReturn = 0.0;
                for (size_t i = 0; i < n; i++) {
                    currentReturn += weights[i] * expectedReturns[i];
                }
                
                for (size_t i = 0; i < n; i++) {
                    gradient[i] += 2 * (currentReturn - targetReturn) * expectedReturns[i];
                }
            }
            
            for (size_t i = 0; i < n; i++) {
                weights[i] -= learningRate * gradient[i];
            }
            
            double sum = std::accumulate(weights.begin(), weights.end(), 0.0);
            for (size_t i = 0; i < n; i++) {
                weights[i] /= sum;
                weights[i] = std::max(0.0, std::min(1.0, weights[i]));
            }
        }
        
        return weights;
    }
    
    std::vector<double> findMaxSharpePortfolio(double riskFreeRate = 0.02) {
        size_t n = stocks.size();
        std::vector<double> bestWeights(n, 1.0 / n);
        double bestSharpe = -1e6;
        
        std::random_device rd;
        std::mt19937 gen(rd());
        std::uniform_real_distribution<> dis(0.0, 1.0);
        
        for (int i = 0; i < 10000; i++) {
            std::vector<double> weights(n);
            double sum = 0.0;
            
            for (size_t j = 0; j < n; j++) {
                weights[j] = dis(gen);
                sum += weights[j];
            }
            
            for (size_t j = 0; j < n; j++) {
                weights[j] /= sum;
            }
            
            double portfolioReturn = 0.0;
            double portfolioVariance = 0.0;
            
            for (size_t j = 0; j < n; j++) {
                portfolioReturn += weights[j] * expectedReturns[j];
            }
            
            for (size_t j = 0; j < n; j++) {
                for (size_t k = 0; k < n; k++) {
                    portfolioVariance += weights[j] * weights[k] * covarianceMatrix[j][k];
                }
            }
            
            double sharpe = (portfolioReturn - riskFreeRate) / std::sqrt(portfolioVariance);
            
            if (sharpe > bestSharpe) {
                bestSharpe = sharpe;
                bestWeights = weights;
            }
        }
        
        return bestWeights;
    }
    
    void displayOptimalPortfolio() {
        auto weights = findMaxSharpePortfolio();
        
        std::cout << "\n🎯 OPTIMAL PORTFOLIO (Max Sharpe Ratio)" << std::endl;
        std::cout << std::string(40, '-') << std::endl;
        for (size_t i = 0; i < stocks.size(); i++) {
            std::cout << stocks[i]->getSymbol() << ": " 
                      << std::setprecision(2) << std::fixed 
                      << (weights[i] * 100) << "%" << std::endl;
        }
        
        double portfolioReturn = 0.0;
        double portfolioVariance = 0.0;
        
        for (size_t i = 0; i < stocks.size(); i++) {
            portfolioReturn += weights[i] * expectedReturns[i];
            for (size_t j = 0; j < stocks.size(); j++) {
                portfolioVariance += weights[i] * weights[j] * covarianceMatrix[i][j];
            }
        }
        
        std::cout << "\nExpected Return: " << (portfolioReturn * 100) << "%" << std::endl;
        std::cout << "Expected Volatility: " << (std::sqrt(portfolioVariance) * 100) << "%" << std::endl;
        std::cout << "Sharpe Ratio: " << ((portfolioReturn - 0.02) / std::sqrt(portfolioVariance)) << std::endl;
    }
};

// ==================== HIGH-FREQUENCY TRADING ENGINE ====================

class HFTEngine {
private:
    std::atomic<bool> running;
    std::thread engineThread;
    std::unordered_map<std::string, std::deque<MarketData>> marketDataBuffer;
    mutable std::mutex dataMutex;
    std::chrono::nanoseconds totalLatency;
    int tradeCount;
    double spreadMultiplier;
    double inventoryTarget;
    double currentInventory;
    
public:
    HFTEngine(double targetInventory = 0.5, double spreadMult = 1.2) 
        : running(false), totalLatency(0), tradeCount(0), 
          inventoryTarget(targetInventory), spreadMultiplier(spreadMult), currentInventory(0.0) {}
    
    ~HFTEngine() { stop(); }
    
    void start() {
        running = true;
        engineThread = std::thread(&HFTEngine::run, this);
    }
    
    void stop() {
        running = false;
        if (engineThread.joinable()) {
            engineThread.join();
        }
    }
    
    void onMarketData(const MarketData& data) {
        auto start = std::chrono::high_resolution_clock::now();
        
        {
            std::lock_guard<std::mutex> lock(dataMutex);
            marketDataBuffer[data.symbol].push_back(data);
            
            if (marketDataBuffer[data.symbol].size() > 1000) {
                marketDataBuffer[data.symbol].pop_front();
            }
        }
        
        auto end = std::chrono::high_resolution_clock::now();
        auto latency = std::chrono::duration_cast<std::chrono::nanoseconds>(end - start);
        totalLatency += latency;
        tradeCount++;
    }
    
    Order* createOrder(const std::string& symbol, OrderSide side, double price, int quantity) {
        uint64_t orderId = generateOrderId();
        uint64_t timestamp = getMicrosecondTimestamp();
        
        Order* order = new Order(orderId, symbol, side, OrderType::LIMIT, price, quantity, timestamp);
        return order;
    }
    
    std::pair<Order*, Order*> marketMake(const std::string& symbol, double midPrice, int quoteQuantity) {
        double bidPrice = midPrice * (1 - spreadMultiplier * 0.0005);
        double askPrice = midPrice * (1 + spreadMultiplier * 0.0005);
        
        double inventoryAdjustment = (currentInventory - inventoryTarget) * 0.0001;
        bidPrice -= inventoryAdjustment;
        askPrice -= inventoryAdjustment;
        
        Order* buyOrder = createOrder(symbol, OrderSide::BUY, bidPrice, quoteQuantity);
        Order* sellOrder = createOrder(symbol, OrderSide::SELL, askPrice, quoteQuantity);
        
        return {buyOrder, sellOrder};
    }
    
private:
    void run() {
        while (running) {
            std::this_thread::sleep_for(std::chrono::microseconds(10));
            processSignals();
        }
    }
    
    void processSignals() {
        std::lock_guard<std::mutex> lock(dataMutex);
        for (auto& pair : marketDataBuffer) {
            const std::string& symbol = pair.first;
            auto& data = pair.second;
            if (data.size() < 2) continue;
            
            double bidAskImbalance = detectOrderFlowImbalance(data);
            
            if (bidAskImbalance > 0.7) {
                // Strong buying pressure - could generate buy signal
            } else if (bidAskImbalance < 0.3) {
                // Strong selling pressure - could generate sell signal
            }
        }
    }
    
    double detectOrderFlowImbalance(const std::deque<MarketData>& data) {
        if (data.size() < 100) return 0.5;
        
        double buyVolume = 0.0, sellVolume = 0.0;
        for (const auto& tick : data) {
            if (tick.lastPrice > tick.vwap) {
                buyVolume += tick.volume;
            } else {
                sellVolume += tick.volume;
            }
        }
        
        double totalVolume = buyVolume + sellVolume;
        return totalVolume > 0 ? buyVolume / totalVolume : 0.5;
    }
    
    uint64_t generateOrderId() {
        static std::atomic<uint64_t> counter{0};
        return counter++;
    }
    
    uint64_t getMicrosecondTimestamp() {
        auto now = std::chrono::high_resolution_clock::now();
        return std::chrono::duration_cast<std::chrono::microseconds>(
            now.time_since_epoch()).count();
    }
};

// ==================== MAIN FUNCTION ====================

int main() {
    std::cout << "\n";
    std::cout << "╔══════════════════════════════════════════════════════════════╗\n";
    std::cout << "║     BLOOMBERG-STYLE STOCK TRADING & PORTFOLIO SYSTEM        ║\n";
    std::cout << "║         High-Frequency Trading + Quantitative Models        ║\n";
    std::cout << "╚══════════════════════════════════════════════════════════════╝\n";
    
    // Create stocks with historical price data
    std::vector<Stock> stocks;
    
    // Stock A (AAPL-like)
    Stock aapl("AAPL", "Apple Inc.", "Technology");
    std::vector<double> aaplPrices = {150.0, 152.5, 148.0, 149.5, 155.0, 157.5, 153.0, 158.0, 160.0, 159.5,
                                       162.0, 161.5, 163.0, 165.5, 164.0, 166.0, 168.5, 167.0, 169.0, 170.0};
    for (double price : aaplPrices) aapl.addPrice(price);
    stocks.push_back(aapl);
    
    // Stock B (GOOGL-like)
    Stock googl("GOOGL", "Alphabet Inc.", "Technology");
    std::vector<double> googlPrices = {2800.0, 2820.0, 2790.0, 2810.0, 2850.0, 2840.0, 2860.0, 2880.0, 2870.0, 2890.0,
                                       2910.0, 2900.0, 2920.0, 2940.0, 2930.0, 2950.0, 2970.0, 2960.0, 2980.0, 3000.0};
    for (double price : googlPrices) googl.addPrice(price);
    stocks.push_back(googl);
    
    // Stock C (MSFT-like)
    Stock msft("MSFT", "Microsoft Corp.", "Technology");
    std::vector<double> msftPrices = {300.0, 305.0, 298.0, 302.0, 310.0, 315.0, 312.0, 318.0, 320.0, 325.0,
                                      322.0, 328.0, 330.0, 335.0, 332.0, 338.0, 340.0, 345.0, 342.0, 348.0};
    for (double price : msftPrices) msft.addPrice(price);
    stocks.push_back(msft);
    
    // Stock D (AMZN-like)
    Stock amzn("AMZN", "Amazon.com Inc.", "Consumer Cyclical");
    std::vector<double> amznPrices = {128.0, 130.5, 127.0, 129.0, 132.0, 135.0, 133.0, 136.0, 138.0, 140.0,
                                      139.0, 141.0, 143.0, 142.0, 144.0, 146.0, 145.0, 147.0, 149.0, 150.0};
    for (double price : amznPrices) amzn.addPrice(price);
    stocks.push_back(amzn);
    
    // Display stock statistics
    std::cout << "\n📈 STOCK STATISTICS\n";
    std::cout << std::string(80, '-') << std::endl;
    std::cout << std::left << std::setw(10) << "Symbol"
              << std::setw(20) << "Company"
              << std::setw(12) << "Price"
              << std::setw(12) << "Return"
              << std::setw(12) << "Volatility"
              << std::setw(12) << "Sharpe" << std::endl;
    std::cout << std::string(80, '-') << std::endl;
    
    for (auto& stock : stocks) {
        std::cout << std::left << std::setw(10) << stock.getSymbol()
                  << std::setw(20) << stock.getCompanyName()
                  << "$" << std::setw(11) << std::fixed << std::setprecision(2) << stock.getCurrentPrice()
                  << std::setw(11) << (stock.getMeanReturn() * 100) << "%"
                  << std::setw(11) << (stock.getVolatility() * 100) << "%"
                  << std::setw(11) << stock.getSharpeRatio() << std::endl;
    }
    
    // Create portfolio
    Portfolio portfolio(100000.0, 0.02);
    RiskManager riskManager(100000.0, 0.15, 0.03, 0.20, 2.0);
    QuantitativeModels quantModels;
    OrderBook orderBook;
    HFTEngine hftEngine(0.5, 1.2);
    
    // Start HFT engine
    hftEngine.start();
    
    // Execute trades
    std::cout << "\n💹 EXECUTING TRADES\n";
    std::cout << std::string(50, '-') << std::endl;
    
    portfolio.buyStock(&stocks[0], 100);   // Buy 100 AAPL shares
    portfolio.buyStock(&stocks[1], 10);    // Buy 10 GOOGL shares
    portfolio.buyStock(&stocks[2], 50);    // Buy 50 MSFT shares
    portfolio.buyStock(&stocks[3], 200);   // Buy 200 AMZN shares
    
    // Update risk positions
    riskManager.addPosition("AAPL", 100 * stocks[0].getCurrentPrice());
    riskManager.addPosition("GOOGL", 10 * stocks[1].getCurrentPrice());
    riskManager.addPosition("MSFT", 50 * stocks[2].getCurrentPrice());
    riskManager.addPosition("AMZN", 200 * stocks[3].getCurrentPrice());
    
    // Display portfolio
    portfolio.displayPortfolio();
    
    // Display risk metrics
    riskManager.displayRiskMetrics();
    
    // Portfolio optimization
    std::vector<Stock*> stockPtrs;
    for (auto& stock : stocks) {
        stockPtrs.push_back(&stock);
    }
    
    PortfolioOptimizer optimizer(stockPtrs);
    optimizer.displayOptimalPortfolio();
    
    // Quantitative analysis
    std::cout << "\n📐 QUANTITATIVE ANALYSIS\n";
    std::cout << std::string(50, '-') << std::endl;
    
    // Calculate RSI for AAPL
    double rsi = quantModels.calculateRSI(stocks[0].getPrices(), 14);
    std::cout << "AAPL RSI (14): " << std::fixed << std::setprecision(2) << rsi << std::endl;
    
    // Calculate Bollinger Bands for GOOGL
    auto bands = quantModels.calculateBollingerBands(stocks[1].getPrices(), 20, 2);
    std::cout << "GOOGL Bollinger Bands - Upper: $" << bands.upper 
              << ", Middle: $" << bands.middle 
              << ", Lower: $" << bands.lower << std::endl;
    
    // Calculate MACD for MSFT
    auto macd = quantModels.calculateMACD(stocks[2].getPrices(), 12, 26, 9);
    std::cout << "MSFT MACD: " << macd.macd << " | Signal: " << macd.signal << std::endl;
    
    // Calculate correlation between AAPL and MSFT
    double correlation = quantModels.calculateBeta(stocks[0].getReturns(), stocks[2].getReturns());
    std::cout << "AAPL-MSFT Correlation: " << correlation << std::endl;
    
    // Simulate market movement and rebalance
    std::cout << "\n🔄 SIMULATING MARKET MOVEMENT & REBALANCING\n";
    std::cout << std::string(50, '-') << std::endl;
    
    // Add new prices (simulating one month later)
    stocks[0].addPrice(175.50);
    stocks[1].addPrice(3050.00);
    stocks[2].addPrice(355.00);
    stocks[3].addPrice(155.00);
    
    std::cout << "New prices after market movement:\n";
    for (auto& stock : stocks) {
        std::cout << "  " << stock.getSymbol() << ": $" << stock.getCurrentPrice() << std::endl;
    }
    
    // Rebalance portfolio
    portfolio.sellStock("AAPL", 20);
    portfolio.buyStock(&stocks[2], 30);
    portfolio.sellStock("AMZN", 50);
    
    // Update portfolio value and display
    portfolio.updateHistoricalValue();
    portfolio.displayPortfolio();
    
    // Display trade history
    std::cout << "\n📜 TRADE HISTORY\n";
    std::cout << std::string(60, '-') << std::endl;
    for (const auto& trade : portfolio.getTradeHistory()) {
        std::cout << "Trade #" << trade.tradeId << ": " << trade.symbol 
                  << " | " << trade.quantity << " shares @ $" << trade.price
                  << std::endl;
    }
    
    // Stop HFT engine
    hftEngine.stop();
    
    std::cout << "\n✅ System execution completed successfully!\n";
    std::cout << "══════════════════════════════════════════════════════════════\n";
    
    return 0;
}