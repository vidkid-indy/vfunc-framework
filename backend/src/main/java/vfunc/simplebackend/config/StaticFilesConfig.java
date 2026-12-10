// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.config;

import java.nio.file.Path;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Serves the front end from the same origin (so the session cookie is first-party and no CORS is needed).
 * Only these roots are mapped, and SecurityConfig.PUBLIC_FILES lets through only the files a page needs:
 * not README, not test/, not internal/.
 */
@Configuration
public class StaticFilesConfig implements WebMvcConfigurer {

    private final String root;

    public StaticFilesConfig(AppProperties properties) {
        this.root = Path.of(properties.staticRoot()).toAbsolutePath().normalize().toUri().toString();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String frontend = root + "frontend/";
        registry.addResourceHandler("/*.html").addResourceLocations(frontend);
        registry.addResourceHandler("/css/**").addResourceLocations(frontend + "css/");
        registry.addResourceHandler("/js/**").addResourceLocations(frontend + "js/");
        registry.addResourceHandler("/locales/**").addResourceLocations(frontend + "locales/");
        registry.addResourceHandler("/vendor/**").addResourceLocations(frontend + "vendor/");
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // "?mode=http": the page talks to this server (without it the page would use its mock server)
        registry.addRedirectViewController("/", "/index.html?mode=http");
    }
}
