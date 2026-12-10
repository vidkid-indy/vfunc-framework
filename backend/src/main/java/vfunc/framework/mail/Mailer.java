// SPDX-License-Identifier: Apache-2.0
package vfunc.framework.mail;

/** Sends one plain-text mail. Which implementation runs is decided by vfunc.mail.mode. */
public interface Mailer {
    void send(String to, String subject, String body);
}
