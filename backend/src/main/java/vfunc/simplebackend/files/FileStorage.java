// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.files;

import java.util.Optional;

/**
 * Abstraction for storing and retrieving binary file payloads. Default implementation uses the local
 * filesystem ({@link LocalFileStorage}); can be swapped for S3/MinIO without changing controllers.
 */
public interface FileStorage {

    void save(String storedKey, byte[] content);

    Optional<byte[]> load(String storedKey);

    void delete(String storedKey);
}
