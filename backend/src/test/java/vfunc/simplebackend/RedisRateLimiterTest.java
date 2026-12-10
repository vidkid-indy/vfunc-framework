// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import vfunc.simplebackend.api.ApiException;
import vfunc.simplebackend.common.RedisRateLimiter;

/** Unit tests for RedisRateLimiter sliding-window behavior without requiring a live Redis server. */
class RedisRateLimiterTest {

    @Test
    @SuppressWarnings("unchecked")
    void allowsBelowLimitAndRejectsAtLimit() {
        StringRedisTemplate redis = mock(StringRedisTemplate.class);
        ZSetOperations<String, String> zset = mock(ZSetOperations.class);
        when(redis.opsForZSet()).thenReturn(zset);
        when(zset.zCard("vfunc:rl:login:127.0.0.1")).thenReturn(0L, 1L, 2L);

        RedisRateLimiter limiter = new RedisRateLimiter(redis);
        Duration window = Duration.ofMinutes(1);

        limiter.check("login:127.0.0.1", 2, window);
        limiter.check("login:127.0.0.1", 2, window);
        ApiException ex = assertThrows(ApiException.class, () -> limiter.check("login:127.0.0.1", 2, window));
        assertEquals(429, ex.status().value());
        assertEquals("TOO_MANY_REQUESTS", ex.code());

        verify(zset, times(2)).add(eq("vfunc:rl:login:127.0.0.1"), anyString(), anyDouble());
        verify(redis, times(2)).expire("vfunc:rl:login:127.0.0.1", window);
    }
}
