// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * The settings of the application (prefix "simplebackend").
 *
 * @param secret         the key that protects the one-time codes; at least 32 characters. It has no default:
 *                       outside the demo profile the application does not start without it. Set it from the
 *                       environment (SIMPLEBACKEND_SECRET), never in a file of the repository.
 * @param staticRoot     the root folder of the repository that holds frontend/
 * @param allowedOrigins origins besides the host of the request that may send changes (behind a proxy)
 * @param csp            the Content-Security-Policy header of every answer
 * @param limits         request limits (per client address and per target)
 * @param mail           how mail leaves: "outbox" (a table and the log: demo and tests) or "smtp"
 * @param storage        local upload storage directory and single-file byte limit
 */
@ConfigurationProperties(prefix = "simplebackend")
public record AppProperties(String secret, String staticRoot, List<String> allowedOrigins, String csp,
                            Limits limits, Mail mail, Storage storage) {

    /** @param authPerMinute calls of sign in, register, one-time code and reset per client address and minute
     *  @param otpPer10Minutes codes sent for one target in ten minutes */
    public record Limits(Integer authPerMinute, Integer otpPer10Minutes) {
        public Limits {
            if (authPerMinute == null) {
                authPerMinute = 30;
            }
            if (otpPer10Minutes == null) {
                otpPer10Minutes = 5;
            }
        }
    }

    /** @param mode "outbox" or "smtp"; @param from the sender address of the mail */
    public record Mail(String mode, String from) {
        public Mail {
            if (mode == null || mode.isBlank()) {
                mode = "smtp";
            }
            if (from == null || from.isBlank()) {
                from = "no-reply@localhost";
            }
        }
    }

    /** @param dir local directory for uploaded files; @param maxFileBytes max size per file (default 5 MB) */
    public record Storage(String dir, Long maxFileBytes) {
        public Storage {
            if (dir == null || dir.isBlank()) {
                dir = System.getProperty("java.io.tmpdir") + "/vfunc-uploads";
            }
            if (maxFileBytes == null || maxFileBytes <= 0) {
                maxFileBytes = 5L * 1024 * 1024;
            }
        }
    }

    public AppProperties {
        if (staticRoot == null || staticRoot.isBlank()) {
            staticRoot = "..";
        }
        if (allowedOrigins == null) {
            allowedOrigins = List.of();
        }
        if (csp == null || csp.isBlank()) {
            csp = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; "
                    + "style-src-attr 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; "
                    + "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
        }
        if (limits == null) {
            limits = new Limits(null, null);
        }
        if (mail == null) {
            mail = new Mail(null, null);
        }
        if (storage == null) {
            storage = new Storage(null, null);
        }
    }
}
