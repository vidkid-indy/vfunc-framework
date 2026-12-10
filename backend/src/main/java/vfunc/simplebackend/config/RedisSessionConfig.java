// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.session.data.redis.config.annotation.web.http.EnableRedisIndexedHttpSession;

/**
 * Enables indexed Spring Session storage in Redis only when the {@code redis} profile is active.
 */
@Configuration
@Profile("redis")
@EnableRedisIndexedHttpSession(redisNamespace = "vfunc:session")
public class RedisSessionConfig {
}
