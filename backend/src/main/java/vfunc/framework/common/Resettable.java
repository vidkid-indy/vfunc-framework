// SPDX-License-Identifier: Apache-2.0
package vfunc.framework.common;

/** In-memory state that the end-to-end test profile clears between tests (see E2eSupportController). */
public interface Resettable {
    void reset();
}
