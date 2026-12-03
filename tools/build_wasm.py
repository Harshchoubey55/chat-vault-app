"""Builds the Argon2 block function (compression G) as a tiny WebAssembly module and prints it as base64.

Memory layout (bytes): 0..1023 R, 1024..2047 Q, 2048..4095 table of 512 u32 byte offsets for GB calls.
Exports g(dst, x, y, xor): block dst = G(x, y)  (or dst ^= G(x, y) when xor != 0). Memory is imported as env.mem.
"""
import base64, sys

def uleb(n):
    out = bytearray()
    while True:
        b = n & 0x7f; n >>= 7
        if n: out.append(b | 0x80)
        else: out.append(b); return bytes(out)

def sleb(n):
    out = bytearray()
    while True:
        b = n & 0x7f; n >>= 7
        if (n == 0 and not b & 0x40) or (n == -1 and b & 0x40): out.append(b); return bytes(out)
        out.append(b | 0x80)

class F:
    def __init__(s): s.c = bytearray()
    def op(s, *b): s.c += bytes(b); return s
    def lget(s, i): return s.op(0x20, *uleb(i))
    def lset(s, i): return s.op(0x21, *uleb(i))
    def i32(s, v): return s.op(0x41, *sleb(v))
    def i64c(s, v): return s.op(0x42, *sleb(v))
    def ld64(s, off=0): return s.op(0x29, 3, *uleb(off))
    def st64(s, off=0): return s.op(0x37, 3, *uleb(off))
    def ld32(s, off=0): return s.op(0x28, 2, *uleb(off))

I32_ADD, I32_LTU, I32_EQZ = 0x6a, 0x49, 0x45
I64_ADD, I64_MUL, I64_AND, I64_XOR, I64_SHL, I64_ROTR = 0x7c, 0x7e, 0x83, 0x85, 0x86, 0x8a
LOOP, BLOCK, IF, END, BR_IF, CALL, VOID = 0x03, 0x02, 0x04, 0x0b, 0x0d, 0x10, 0x40
MASK = 0xffffffff

def gb():
    # params a b c d (i32 byte addresses); locals 4..7 = va vb vc vd (i64)
    f = F(); A, B_, C, D = 4, 5, 6, 7
    for p, l in ((0, A), (1, B_), (2, C), (3, D)): f.lget(p).ld64().lset(l)
    def mix(x, y):  # x = x + y + 2 * lo(x) * lo(y)
        f.lget(x).lget(y).op(I64_ADD)
        f.lget(x).i64c(MASK).op(I64_AND).lget(y).i64c(MASK).op(I64_AND).op(I64_MUL).i64c(1).op(I64_SHL)
        f.op(I64_ADD).lset(x)
    def rot(x, y, n):  # x = rotr(x ^ y, n)
        f.lget(x).lget(y).op(I64_XOR).i64c(n).op(I64_ROTR).lset(x)
    mix(A, B_); rot(D, A, 32); mix(C, D); rot(B_, C, 24)
    mix(A, B_); rot(D, A, 16); mix(C, D); rot(B_, C, 63)
    for p, l in ((0, A), (1, B_), (2, C), (3, D)): f.lget(p).lget(l).st64()
    f.op(END)
    return bytes(uleb(1)) + uleb(4) + b'\x7e' + bytes(f.c)  # 1 local group: 4 x i64

def g():
    # params dst x y xor (i32); locals 4 = i (i32), 5 = v (i64)
    f = F(); I, V = 4, 5
    # for i in 0..1023 step 8: r = x[i] ^ y[i]; R[i] = r; Q[i] = r
    f.i32(0).lset(I)
    f.op(LOOP, VOID)
    f.lget(0 + 1).lget(I).op(I32_ADD).ld64().lget(2).lget(I).op(I32_ADD).ld64().op(I64_XOR).lset(V)
    f.lget(I).lget(V).st64(0)
    f.lget(I).lget(V).st64(1024)
    f.lget(I).i32(8).op(I32_ADD).lset(I)
    f.lget(I).i32(1024).op(I32_LTU).op(BR_IF, 0)
    f.op(END)
    # for k in 0..2047 step 16: gb(1024 + T[k], 1024 + T[k+4], 1024 + T[k+8], 1024 + T[k+12])
    f.i32(0).lset(I)
    f.op(LOOP, VOID)
    for j in range(4): f.lget(I).ld32(2048 + 4 * j).i32(1024).op(I32_ADD)
    f.op(CALL, 0)
    f.lget(I).i32(16).op(I32_ADD).lset(I)
    f.lget(I).i32(2048).op(I32_LTU).op(BR_IF, 0)
    f.op(END)
    # for i in 0..1023 step 8: v = Q[i] ^ R[i]; if xor: v ^= dst[i]; dst[i] = v
    f.i32(0).lset(I)
    f.op(LOOP, VOID)
    f.lget(I).ld64(1024).lget(I).ld64(0).op(I64_XOR).lset(V)
    f.lget(3).op(IF, VOID).lget(V).lget(0).lget(I).op(I32_ADD).ld64().op(I64_XOR).lset(V).op(END)
    f.lget(0).lget(I).op(I32_ADD).lget(V).st64()
    f.lget(I).i32(8).op(I32_ADD).lset(I)
    f.lget(I).i32(1024).op(I32_LTU).op(BR_IF, 0)
    f.op(END)
    f.op(END)
    return bytes(uleb(2)) + uleb(1) + b'\x7f' + uleb(1) + b'\x7e' + bytes(f.c)

def sec(i, body): return bytes([i]) + uleb(len(body)) + body
def vec(items): return uleb(len(items)) + b''.join(items)
def name(s): b = s.encode(); return uleb(len(b)) + b

types = vec([b'\x60' + vec([b'\x7f'] * 4) + vec([])])                        # (i32 x4) -> ()
imports = vec([name('env') + name('mem') + b'\x02' + b'\x00' + uleb(1)])      # memory, min 1 page
funcs = vec([uleb(0), uleb(0)])                                               # gb, g both type 0
exports = vec([name('g') + b'\x00' + uleb(1)])
code = vec([uleb(len(b)) + b for b in (gb(), g())])
mod = b'\x00asm' + b'\x01\x00\x00\x00' + sec(1, types) + sec(2, imports) + sec(3, funcs) + sec(7, exports) + sec(10, code)
if len(sys.argv) > 1: open(sys.argv[1], 'wb').write(mod)
print(base64.b64encode(mod).decode())
