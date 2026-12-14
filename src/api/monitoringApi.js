import { config } from '@/config/appConfig'
import { request } from './axiosClient'
import { endpoints } from './endpoints'
import { mockProvider } from '@/mock/mockProvider'

/**
 * Monitoring service — the Big Data pipeline telemetry.
 * Contracts:
 *   GET /monitoring/kafka        -> counters, throughput, consumer lag
 *   GET /monitoring/spark        -> job counters, processing time, records
 *   GET /monitoring/bloom-filter -> lookups, matches, false-positive rate, memory
 *   GET /monitoring/ml           -> model status, requests, latency, metrics
 *
 * Each normalizer accepts snake_case or camelCase and returns `null` for values
 * the backend did not report, so the UI can show an honest "not reported"
 * state instead of a fabricated number.
 */

function isObject(value) {
  return value !== null && typeof value === 'object'
}

function pick(source, keys, fallback = null) {
  if (!isObject(source)) return fallback
  for (const key of keys) {
    const value = source[key]
    if (value !== undefined && value !== null && value !== '') return value
  }
  return fallback
}

function num(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function str(value, fallback = null) {
  if (value === null || value === undefined) return fallback
  return String(value)
}

function normalizeSeries(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((point, index) => {
      if (typeof point === 'number') return { timestamp: null, value: point, index }
      return {
        timestamp: str(pick(point, ['timestamp', 'time', 't']), null),
        label: str(pick(point, ['label', 'name'], null)),
        value: num(pick(point, ['value', 'tps', 'count', 'records', 'throughput'], null), null),
        index,
      }
    })
    .filter((point) => point.value !== null)
}

export function normalizeKafka(raw) {
  if (!isObject(raw)) return null
  return {
    status: str(pick(raw, ['status', 'state', 'health'], 'unknown')),
    updatedAt: str(pick(raw, ['updatedAt', 'updated_at', 'timestamp'], null)),
    topics: Array.isArray(pick(raw, ['topics'], [])) ? pick(raw, ['topics'], []) : [],
    partitions: num(pick(raw, ['partitions', 'partition_count'])),
    messagesReceived: num(pick(raw, ['messagesReceived', 'messages_received', 'received', 'total_messages'])),
    messagesProcessed: num(pick(raw, ['messagesProcessed', 'messages_processed', 'processed'])),
    throughputPerSecond: num(pick(raw, ['throughputPerSecond', 'throughput_per_second', 'throughput', 'tps'])),
    consumerLag: num(pick(raw, ['consumerLag', 'consumer_lag', 'lag'])),
    lastMessageAt: str(pick(raw, ['lastMessageAt', 'last_message_at', 'last_message'])),
    throughputSeries: normalizeSeries(pick(raw, ['throughputSeries', 'throughput_series', 'series', 'history'], [])),
  }
}

export function normalizeSpark(raw) {
  if (!isObject(raw)) return null
  return {
    status: str(pick(raw, ['status', 'state', 'health'], 'unknown')),
    updatedAt: str(pick(raw, ['updatedAt', 'updated_at', 'timestamp'], null)),
    application: str(pick(raw, ['application', 'app_name', 'application_name'])),
    jobsExecuted: num(pick(raw, ['jobsExecuted', 'jobs_executed', 'jobs', 'total_jobs'])),
    completedJobs: num(pick(raw, ['completedJobs', 'completed_jobs', 'completed'])),
    failedJobs: num(pick(raw, ['failedJobs', 'failed_jobs', 'failed'])),
    avgProcessingMs: num(pick(raw, ['avgProcessingMs', 'avg_processing_ms', 'avg_processing_time', 'processing_time_ms'])),
    recordsProcessed: num(pick(raw, ['recordsProcessed', 'records_processed', 'records', 'total_records'])),
    lastRunAt: str(pick(raw, ['lastRunAt', 'last_run_at', 'last_run'])),
    batchIntervalSeconds: num(pick(raw, ['batchIntervalSeconds', 'batch_interval_seconds', 'batch_interval'])),
    series: normalizeSeries(pick(raw, ['series', 'processingSeries', 'processing_series', 'history'], [])),
  }
}

export function normalizeBloomFilter(raw) {
  if (!isObject(raw)) return null
  const lookups = num(pick(raw, ['totalLookups', 'total_lookups', 'lookups']))
  const positive = num(pick(raw, ['positiveMatches', 'positive_matches', 'positives', 'hits']))
  const negative = num(pick(raw, ['negativeMatches', 'negative_matches', 'negatives', 'misses']))
  const rawRate = num(pick(raw, ['falsePositiveRate', 'false_positive_rate', 'fpr']))
  // Contract: percentage points (0.72 means 0.72%), so no scaling is applied.
  const falsePositiveRate = rawRate

  return {
    status: str(pick(raw, ['status', 'state', 'health'], 'unknown')),
    updatedAt: str(pick(raw, ['updatedAt', 'updated_at', 'timestamp'], null)),
    totalLookups: lookups,
    positiveMatches: positive,
    negativeMatches: negative,
    falsePositiveRate,
    targetFalsePositiveRate: num(pick(raw, ['targetFalsePositiveRate', 'target_false_positive_rate', 'target_fpr']), 1),
    falsePositives: num(pick(raw, ['falsePositives', 'false_positives'])),
    itemsInserted: num(pick(raw, ['itemsInserted', 'items_inserted', 'elements'])),
    bitsAllocated: num(pick(raw, ['bitsAllocated', 'bits_allocated', 'bits'])),
    hashFunctions: num(pick(raw, ['hashFunctions', 'hash_functions', 'k'])),
    memoryUsageMb: num(pick(raw, ['memoryUsageMb', 'memory_usage_mb', 'memory_mb'])),
    lastRebuiltAt: str(pick(raw, ['lastRebuiltAt', 'last_rebuilt_at', 'rebuilt_at'])),
  }
}

export function normalizeMl(raw) {
  if (!isObject(raw)) return null
  const metricsRaw = pick(raw, ['metrics', 'model_metrics', 'performance'], null)
  const metrics = isObject(metricsRaw)
    ? {
        mae: num(pick(metricsRaw, ['mae', 'MAE'])),
        rmse: num(pick(metricsRaw, ['rmse', 'RMSE'])),
        r2: num(pick(metricsRaw, ['r2', 'r2_score', 'R2'])),
        accuracyWithin2C: num(pick(metricsRaw, ['accuracyWithin2C', 'accuracy_within_2c', 'accuracy'])),
      }
    : null

  return {
    status: str(pick(raw, ['status', 'state', 'health'], 'unknown')),
    updatedAt: str(pick(raw, ['updatedAt', 'updated_at', 'timestamp'], null)),
    modelName: str(pick(raw, ['modelName', 'model_name', 'name'])),
    modelVersion: str(pick(raw, ['modelVersion', 'model_version', 'version'])),
    framework: str(pick(raw, ['framework', 'runtime', 'engine'])),
    predictionRequests: num(pick(raw, ['predictionRequests', 'prediction_requests', 'requests', 'predictions'])),
    avgLatencyMs: num(pick(raw, ['avgLatencyMs', 'avg_latency_ms', 'latency_ms', 'avg_latency'])),
    p95LatencyMs: num(pick(raw, ['p95LatencyMs', 'p95_latency_ms', 'p95'])),
    lastPredictionAt: str(pick(raw, ['lastPredictionAt', 'last_prediction_at', 'last_prediction'])),
    lastTrainedAt: str(pick(raw, ['lastTrainedAt', 'last_trained_at', 'last_trained'])),
    metrics,
  }
}

export async function getKafkaMetrics({ signal } = {}) {
  if (config.useMockData) return normalizeKafka(await mockProvider.getKafkaMetrics())
  return normalizeKafka(await request({ url: endpoints.monitoring.kafka, signal }))
}

export async function getSparkMetrics({ signal } = {}) {
  if (config.useMockData) return normalizeSpark(await mockProvider.getSparkMetrics())
  return normalizeSpark(await request({ url: endpoints.monitoring.spark, signal }))
}

export async function getBloomFilterMetrics({ signal } = {}) {
  if (config.useMockData) return normalizeBloomFilter(await mockProvider.getBloomFilterMetrics())
  return normalizeBloomFilter(await request({ url: endpoints.monitoring.bloomFilter, signal }))
}

export async function getMlMetrics({ signal } = {}) {
  if (config.useMockData) return normalizeMl(await mockProvider.getMlMetrics())
  return normalizeMl(await request({ url: endpoints.monitoring.ml, signal }))
}
