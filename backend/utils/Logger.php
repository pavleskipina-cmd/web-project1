<?php

class Logger
{
    public static function info($message)
    {
        self::write('info', $message);
    }

    public static function error($message)
    {
        self::write('error', $message);
    }

    private static function write($level, $message)
    {
        $line = sprintf(
            "[%s] %s%s",
            date('Y-m-d H:i:s'),
            str_replace(["\r", "\n"], ' ', (string) $message),
            PHP_EOL
        );
        $path = __DIR__ . '/../logs/' . $level . '.log';

        if (file_put_contents($path, $line, FILE_APPEND | LOCK_EX) === false) {
            throw new RuntimeException('Unable to write application log.');
        }
    }
}
