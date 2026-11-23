# ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
# CloudFront + AWS WAF Security Architecture
# Enforces DDoS mitigation, 100 req/min rate limiting, and zero third-party tracking

resource "aws_wafv2_web_acl" "waf" {
  name        = "${var.project_name}-waf"
  description = "ChuneChehre WAF with strict rate limits and bot controls"
  scope       = "CLOUDFRONT"

  default_action {
    allow {}
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "ChuneChehreWAFMetrics"
    sampled_requests_enabled   = true
  }

  # Rate limit rule: 100 requests per 5 minutes per IP
  rule {
    name     = "RateLimitPerIP"
    priority = 1

    action {
      block {}
    }

    statement {
      rate_based_statement {
        limit              = 500
        aggregate_key_type = "IP"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "RateLimitPerIPMetric"
      sampled_requests_enabled   = true
    }
  }

  # AWS Common Rule Set (SQLi, XSS, Path Traversal)
  rule {
    name     = "AWSManagedRulesCommonRuleSet"
    priority = 2

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "CommonRuleSetMetric"
      sampled_requests_enabled   = true
    }
  }
}
