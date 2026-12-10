// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.files;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import org.springframework.stereotype.Component;
import vfunc.simplebackend.config.AppProperties;

/**
 * Local disk {@link FileStorage} rooted at {@code simplebackend.storage.dir}. Every key is resolved
 * and verified to stay inside the root directory.
 */
@Component
public class LocalFileStorage implements FileStorage {

    private final Path root;

    public LocalFileStorage(AppProperties properties) {
        this.root = Path.of(properties.storage().dir()).toAbsolutePath().normalize();
    }

    private Path resolveSafe(String storedKey) {
        Path target = root.resolve(storedKey).normalize();
        if (!target.startsWith(root)) {
            throw new IllegalArgumentException("Invalid storage key.");
        }
        return target;
    }

    @Override
    public void save(String storedKey, byte[] content) {
        Path target = resolveSafe(storedKey);
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, content);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to write uploaded file.", e);
        }
    }

    @Override
    public Optional<byte[]> load(String storedKey) {
        Path target = resolveSafe(storedKey);
        if (!Files.isRegularFile(target)) {
            return Optional.empty();
        }
        try {
            return Optional.of(Files.readAllBytes(target));
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to read stored file.", e);
        }
    }

    @Override
    public void delete(String storedKey) {
        Path target = resolveSafe(storedKey);
        try {
            Files.deleteIfExists(target);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to delete stored file.", e);
        }
    }
}
